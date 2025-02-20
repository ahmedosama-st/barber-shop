import {
  BadRequestException,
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
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { ServiceService } from '@modules/service/services/service.service';
import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { chain, isEmpty, isNil, omit, sortBy } from 'lodash';
import { GetBookingsResponse } from '@modules/booking/responses/get-bookings.response';
import { utc } from 'moment';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { plainToInstance } from 'class-transformer';
import { BookingDto } from '@modules/booking/dtos/booking.dto';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly barberService: BarberService,
    private readonly userService: UserService,
    private readonly shopService: ShopService,
    private readonly branchService: BranchService,
    private readonly timeslotService: TimeSlotService,
    private readonly serviceService: ServiceService,
  ) {}
  async createBooking(createBookingRequest: CreateBookingRequest) {
    const {
      userId,
      barberId,
      shopId,
      branchId,
      timeslot,
      serviceIds,
      totalAmount,
    } = createBookingRequest;

    // Validate that the timeslot is not in the past
    const bookingTime = utc(`${timeslot.date} ${timeslot.startTime}`);
    if (bookingTime.isBefore(utc())) {
      throw new BadRequestException(
        'Why do you want to have a booking in the past? :(',
      );
    }

    // Transaction to handle race conditions and ensure atomicity
    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        // Check if a booking already exists for the given conditions
        const existingBooking = await entityManager.findOne(BookingEntity, {
          where: {
            bookingDate: Between(
              new Date(`${timeslot.date} ${timeslot.startTime}`),
              new Date(`${timeslot.date} ${timeslot.endTime}`),
            ),
            barber: { id: barberId },
            branch: { id: branchId },
            user: { id: userId },
          },
        });

        if (existingBooking) {
          throw new BadRequestException('Booking already exists');
        }

        // Fetch required entities in parallel using Promise.all
        const [barber, shop, branch, user] = await Promise.all([
          this.barberService.findById(barberId),
          this.shopService.findById(shopId),
          this.branchService.findById(branchId, userId),
          this.userService.findById(userId),
        ]);

        // Fetch available timeslots for the given time range and barber
        const timeslots = await this.timeslotService.findBy({
          where: {
            barber: { id: barberId },
            date: timeslot.date,
            startTime: MoreThanOrEqual(timeslot.startTime),
            endTime: LessThanOrEqual(timeslot.endTime),
          },
          relations: ['barber'],
        });

        if (!timeslots.length) {
          throw new NotFoundException('Timeslot not available');
        }

        // Fetch services and validate their existence
        const services = await this.serviceService.findBy({
          where: { id: In(serviceIds) },
        });

        if (!services || !services.length) {
          throw new NotFoundException('One or more services were not found');
        }

        // Calculate total service duration
        const servicesDuration = services.reduce(
          (total, service) => total + service.averageDuration,
          0,
        );

        // Calculate total duration of available timeslots
        const timeslotsDuration = timeslots.reduce((total, slot) => {
          const [startHour, startMinute] = slot.startTime
            .split(':')
            .map(Number);
          const [endHour, endMinute] = slot.endTime.split(':').map(Number);
          const startInMinutes = startHour * 60 + startMinute;
          const endInMinutes = endHour * 60 + endMinute;

          return total + (endInMinutes - startInMinutes);
        }, 0);

        // Ensure timeslots cover the services duration
        if (timeslotsDuration !== servicesDuration) {
          throw new BadRequestException(
            'Available timeslots are insufficient for the selected services',
          );
        }

        // Validate the total amount matches the sum of service prices
        const calculatedTotalAmount = services.reduce(
          (total, service) => total + service.price,
          0.0,
        );
        if (Math.abs(calculatedTotalAmount - totalAmount) > 0.01) {
          // Safety margin for floating-point precision
          throw new BadRequestException(
            'Total amount mismatch. Please try again',
          );
        }

        // Map DTO to entity and save the booking
        const entity = BookingMapper.dtoToEntity({
          ...createBookingRequest,
          user,
          barber,
          shop,
          branch,
          timeSlots: timeslots,
          services,
        });

        // Use the entityManager to save the booking atomically
        await entityManager.save(entity);

        return {
          message: 'Booking created successfully',
        };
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
      .leftJoinAndSelect('booking.timeSlots', 'timeSlots')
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
        'timeSlots.id',
        'timeSlots.startTime',
        'timeSlots.endTime',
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
            ...omit(booking, 'status', 'timeSlots'),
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
        startTime: sortedTimeSlots[0].startTime,
        endTime: sortedTimeSlots[sortedTimeSlots.length - 1].endTime,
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
}
