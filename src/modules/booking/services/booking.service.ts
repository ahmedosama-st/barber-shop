import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import {
  Between,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BarberService } from '@modules/barber/services/barber.service';
import { BranchService } from '@modules/branch/services/branch.service';
import { UserService } from '@modules/user/services/user.service';
import { ShopService } from '@modules/shop/services/shop.service';
import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { chain, isEmpty, isNil, omit, sortBy } from 'lodash';
import { GetBookingsResponse } from '@modules/booking/responses/get-bookings.response';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { plainToInstance } from 'class-transformer';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { BookingCompletedEvent } from '@modules/booking/events/booking-completed.event';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { GetBarberBookingsResponse } from '@modules/booking/responses/get-barber-bookings.response';
import { GetBarberBookingsRequest } from '@modules/booking/requests/get-barber-bookings.request';
import dayjs from 'dayjs';
import { SettingsService } from '@modules/settings/services/settings.service';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { Queue } from 'bullmq';
import { LoggerService } from '@common/logger.service';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    @Inject(forwardRef(() => BarberService))
    private readonly barberService: BarberService,
    private readonly userService: UserService,
    private readonly shopService: ShopService,
    private readonly branchService: BranchService,
    private readonly eventEmitter: EventEmitter2,
    private readonly settingsService: SettingsService,
    @InjectQueue(QUEUES.bookings) private readonly bookingQueue: Queue,
    private readonly logger: LoggerService,
    @InjectQueue(QUEUES.notifications)
    private readonly notificationQueue: Queue,
  ) {}
  async createBooking(createBookingRequest: CreateBookingRequest) {
    const {
      userId,
      barberId,
      shopId,
      branchId,
      timeslot,
      serviceIds,
      usePoints,
    } = createBookingRequest;

    let { totalAmount } = createBookingRequest;

    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        const existingBooking = await this.findExistingBooking(
          entityManager,
          userId,
          barberId,
          branchId,
          timeslot,
        );

        const bookingDate = dayjs(`${timeslot.date} ${timeslot.startTime}`);

        if (bookingDate.isBefore(dayjs())) {
          throw new BadRequestException('Cannot book in the past');
        }

        if (existingBooking)
          throw new BadRequestException('Booking already exists');

        const [barber, shop, branch, user] = await this.fetchRelatedEntities(
          barberId,
          shopId,
          branchId,
          userId,
        );

        if (barber.user.id === userId) {
          throw new BadRequestException('Barbers cannot book');
        }

        this.validateBranchAndBarber(branch, barberId, shopId);

        const timeSlots = await this.findAvailableTimeSlots(
          entityManager,
          barberId,
          timeslot,
        );
        if (!timeSlots.length)
          throw new NotFoundException('Timeslot not available');

        const services = await this.fetchServices(entityManager, serviceIds);
        if (!services.length)
          throw new NotFoundException('One or more services were not found');

        this.validateDurationAndCost(services, timeSlots, totalAmount);

        if (usePoints) {
          const pointsToUse =
            Math.floor((user.points as unknown as number) / 100) * 100;

          totalAmount -=
            pointsToUse *
            (await this.settingsService.getSettingsByKey(
              'pointsToMoneyConversionRate',
            ));

          await entityManager.update(
            PointsEntity,
            { user: { id: userId } },
            { points: (user.points as unknown as number) - pointsToUse },
          );
        }

        const bookingEntity = BookingMapper.toEntity({
          ...createBookingRequest,
          totalAmount,
          bookingDate: bookingDate.toDate(),
          user,
          barber,
          shop,
          branch,
          timeSlots,
          services,
        });

        await entityManager.save(bookingEntity);
        await entityManager.update(
          TimeSlotEntity,
          { id: In(timeSlots.map((slot: TimeSlotEntity) => slot.id)) },
          { status: SlotAvailabilityEnum.Booked },
        );
        await this.bookingQueue.add(
          'markBookingAsCompleted',
          {
            bookingId: bookingEntity.id,
            barberId: barber.id,
          },
          {
            delay: dayjs(
              `${timeslot.date} ${timeSlots[timeSlots.length - 1].endTime}`,
            ).diff(dayjs(), 'milliseconds'),
          },
        );

        return { message: 'Booking created successfully' };
      },
    );
  }

  async getOrderHistoryForUser(
    userId: UUID,
    status: BookingStatusEnum,
    limit: number,
    offset: number,
  ): Promise<any[] | GetBookingsResponse> {
    const query = this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.branch', 'branch')
      .leftJoinAndSelect('booking.shop', 'shop')
      .leftJoinAndSelect('booking.timeSlots', 'timeslot')
      .leftJoinAndSelect('booking.services', 'service')
      .select([
        // Select Booking fields
        'booking.id',
        'booking.bookingDate',
        'booking.status',
        'booking.totalAmount',

        // Select Branch fields
        'branch.id',
        'branch.street',
        'branch.city',
        'branch.buildingNumber',

        // Select Shop fields
        'shop.id',
        'shop.name',

        // Select TimeSlots fields
        'timeslot.id',
        'timeslot.startTime',
        'timeslot.endTime',

        //Select service fields
        'service.id',
        'service.name',
        'service.averageDuration',
        'service.price',
      ])
      .where('booking.user_id = :userId', { userId })
      .andWhere(
        isNil(status)
          ? 'booking.status IN (:...statuses)'
          : 'booking.status = :status',
        {
          statuses: Object.values(BookingStatusEnum),
          status,
        },
      )
      .take(limit)
      .skip(offset)
      .addOrderBy('booking.bookingDate', 'DESC');

    // Execute the query with joins
    const bookings = await query.getMany();

    if (!bookings.length) {
      return [];
    }

    // Return the filtered output directly

    return chain(bookings)
      .groupBy((booking) => booking.status.toUpperCase())
      .mapValues((group) =>
        group.map((booking) => {
          const reducedTimeSlot = reduceTimeSlot(booking.timeSlots);

          return {
            ...omit(
              plainToInstance(BookingDto, booking),
              'status',
              'timeSlots',
            ),
            timeSlot: reducedTimeSlot,
          };
        }),
      )
      .value() as any as GetBookingsResponse;

    function reduceTimeSlot(
      timeSlots: { startTime: string; endTime: string }[],
    ) {
      if (isEmpty(timeSlots)) {
        return null; // Handle case where there are no time slots
      }

      const sortedTimeSlots = sortBy(timeSlots, 'startTime');
      return {
        startTime: dayjs(`1970-01-01 ${sortedTimeSlots[0].startTime}`).format(
          'HH:mm',
        ),
        endTime: dayjs(
          `1970-01-01 ${sortedTimeSlots[sortedTimeSlots.length - 1].endTime}`,
        ).format('HH:mm'),
      };
    }
  }

  async getBookingDetails(userId: UUID, bookingId: UUID) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, user: { id: userId } },
      relations: ['branch', 'shop', 'timeSlots', 'services', 'barber'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return plainToInstance(BookingDto, booking, {
      excludeExtraneousValues: true,
    });
  }

  async markBookingAsCompleted(barberId: UUID, bookingId: UUID) {
    const booking = await this.bookingRepository.findOne({
      where: {
        barber: { id: barberId },
        id: bookingId,
        status: BookingStatusEnum.Confirmed,
      },
      relations: {
        barber: true,
        branch: true,
        user: {
          deviceTokens: true,
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (dayjs(booking.bookingDate).isAfter(dayjs())) {
      throw new BadRequestException('Booking date is in the future');
    }

    await this.bookingRepository.update(bookingId, {
      status: BookingStatusEnum.Completed,
    });

    // Fire an event to send notification for the user
    await this.eventEmitter.emitAsync(
      'booking.completed',
      new BookingCompletedEvent(
        plainToInstance(BookingDto, booking, { groups: ['internal'] }),
      ),
    );
  }

  async findById(bookingId: UUID): Promise<BookingDto> {
    const booking = await this.bookingRepository.findOneBy({ id: bookingId });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return plainToInstance(BookingDto, booking);
  }

  async getBarberBookings(
    barberId: UUID,
    options?: Partial<GetBarberBookingsRequest> & {
      mapOptions?: { groups: string[] };
    },
  ): Promise<GetBarberBookingsResponse> {
    const entities = await this.bookingRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.user', 'customer')
      .leftJoinAndSelect('customer.deviceTokens', 'tokens')
      .leftJoinAndSelect('booking.services', 'services')
      .leftJoinAndSelect('booking.timeSlots', 'timeSlots')
      .where('booking.barber_id = :barberId', { barberId })
      .andWhere('booking.booking_date BETWEEN :from AND :to', {
        from: options.from ? options.from : dayjs().toDate(),
        to: options.to ? options.to : dayjs().add(30, 'days').toDate(),
      })
      .andWhere(
        isNil(options.status)
          ? 'booking.status IN (:...statuses)'
          : 'booking.status = :status',
        {
          statuses: Object.values(BookingStatusEnum),
          status: options.status,
        },
      )
      .orderBy('booking.bookingDate', 'DESC')
      .take(options.limit ? options.limit : 20)
      .skip(options.offset ? options.offset : 0)
      .getMany();

    const bookings = plainToInstance(BookingDto, entities, {
      excludeExtraneousValues: true,
      ...options.mapOptions,
    });

    return chain(bookings)
      .groupBy((booking) => dayjs(booking.bookingDate).format('YYYY-MM-DD'))
      .mapValues((bookings) =>
        bookings.map((booking) => ({
          id: booking.id as UUID,
          startTime: booking.timeSlots?.[0]?.startTime ?? '00:00',
          endTime:
            booking.timeSlots?.[booking.timeSlots?.length - 1]?.endTime ??
            '00:00',
          totalDuration: booking.totalDuration,
          services: booking.services,
          specialRequests: booking.specialRequests ?? null,
          cancellationReason:
            booking.status === 'Cancelled' ? booking.cancellationReason : null,
          status: booking.status,
          customer: {
            id: booking.user.id,
            phoneNumber: booking.user.phoneNumber,
            email: booking.user.email,
            tokens: booking.user.deviceTokens,
          },
          price: booking.totalAmount,
        })),
      )
      .value() as unknown as GetBarberBookingsResponse;
  }

  cancelBooking(userId: UUID, bookingId: UUID, reason: string) {
    return this.bookingRepository.manager.transaction(async (entityManager) => {
      const booking = await entityManager.findOne(BookingEntity, {
        where: {
          id: bookingId,
          user: { id: userId },
          status: BookingStatusEnum.Confirmed,
        },
        relations: ['timeSlots'],
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      await entityManager.update(
        BookingEntity,
        { id: bookingId },
        {
          status: BookingStatusEnum.Cancelled,
          cancellationReason: reason,
        },
      );

      await entityManager.update(
        TimeSlotEntity,
        { id: In(booking.timeSlots.map((slot) => slot.id)) },
        { status: SlotAvailabilityEnum.Available },
      );

      const pointsToAdd =
        booking.totalAmount /
        (await this.settingsService.getSettingsByKey(
          'pointsToMoneyConversionRate',
        ));
      await entityManager.update(
        PointsEntity,
        { user: { id: userId } },
        { points: () => `points + ${pointsToAdd}` },
      );

      await entityManager.save(PointsTransactionsEntity, {
        user: { id: userId },
        pointsChange: pointsToAdd,
        type: PointsTransactionEnum.Earned,
        booking: { id: bookingId },
        description: `Booking with id ${bookingId} cancelled. Points credited.`,
      });

      this.logger.log(
        `The booking with id ${bookingId} has been cancelled. The user ${userId} has been credited with ${pointsToAdd} points`,
      );

      return { message: 'Booking cancelled successfully' };
    });
  }

  async createReminder(userId: UUID, bookingId: UUID) {
    const [booking, user] = await Promise.all([
      this.findById(bookingId),
      this.userService.findById(userId),
    ]);

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (booking.status !== BookingStatusEnum.Confirmed) {
      throw new BadRequestException('Booking is not confirmed');
    }

    const reminderDate = dayjs(booking.bookingDate)
      .subtract(1, 'hour')
      .toDate();

    await this.notificationQueue.add(
      'sendBookingReminder',
      {
        bookingId,
        token: user.currentToken,
      },
      { delay: reminderDate.getTime() - Date.now() },
    );
  }

  private async findExistingBooking(
    entityManager: any,
    userId: UUID,
    barberId: UUID,
    branchId: UUID,
    timeslot: any,
  ) {
    return entityManager.findOne(BookingEntity, {
      where: {
        bookingDate: Between(
          dayjs(`${timeslot.date} ${timeslot.startTime}`).toDate(),
          dayjs(`${timeslot.date} ${timeslot.endTime}`).toDate(),
        ),
        barber: { id: barberId },
        branch: { id: branchId },
        user: { id: userId },
      },
    });
  }

  private async fetchRelatedEntities(
    barberId: UUID,
    shopId: UUID,
    branchId: UUID,
    userId: UUID,
  ) {
    return await Promise.all([
      this.barberService.findById(barberId),
      this.shopService.findById(shopId),
      this.branchService.findById(branchId, userId),
      this.userService.findById(userId, { groups: ['internal'] }),
    ]);
  }

  private validateBranchAndBarber(branch: any, barberId: UUID, shopId: UUID) {
    if (branch.shop.id !== shopId) {
      throw new BadRequestException('Branch does not belong to the shop');
    }
    const barberExists = branch.barbers.some(
      (barber: BarberEntity) => barber.id === barberId,
    );
    if (!barberExists) {
      throw new BadRequestException('Barber does not work at this branch');
    }
  }

  private async findAvailableTimeSlots(
    entityManager: any,
    barberId: UUID,
    timeslot: any,
  ) {
    return entityManager.find(TimeSlotEntity, {
      where: {
        barber: { id: barberId },
        date: timeslot.date,
        startTime: MoreThanOrEqual(timeslot.startTime),
        endTime: LessThanOrEqual(timeslot.endTime),
        status: SlotAvailabilityEnum.Available,
      },
      relations: ['barber'],
      lock: { mode: 'pessimistic_write' },
    });
  }

  private async fetchServices(entityManager: any, serviceIds: UUID[]) {
    return entityManager.findBy(ServiceEntity, { id: In(serviceIds) });
  }

  private validateDurationAndCost(
    services: any[],
    timeSlots: any[],
    totalAmount: number,
  ) {
    const servicesDuration = this.calculateServicesDuration(services);
    const timeSlotsDuration = this.calculateTimeSlotsDuration(timeSlots);

    if (servicesDuration !== timeSlotsDuration) {
      throw new BadRequestException(
        'Available timeslots are insufficient for the selected services',
      );
    }

    const calculatedTotal = services.reduce(
      (sum, service) => parseInt(service.price) + sum,
      0,
    );
    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      throw new BadRequestException('Total amount mismatch. Please try again');
    }
  }

  private calculateServicesDuration(services: any[]) {
    return services.reduce(
      (total, service) => total + service.averageDuration,
      0,
    );
  }

  private calculateTimeSlotsDuration(timeSlots: any[]) {
    return timeSlots.reduce((total, slot) => {
      const [startHour, startMinute] = slot.startTime.split(':').map(Number);
      const [endHour, endMinute] = slot.endTime.split(':').map(Number);
      return (
        total + (endHour * 60 + endMinute - (startHour * 60 + startMinute))
      );
    }, 0);
  }
}
