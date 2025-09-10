import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { In, Repository } from 'typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { BarberService } from '@modules/barber/services/barber.service';
import { BranchService } from '@modules/branch/services/branch.service';
import { UserService } from '@modules/user/services/user.service';
import { ShopService } from '@modules/shop/services/shop.service';
import { UUID } from '@common/types/uuid.type';
import {
  BookingStatusEnum,
  isValidTransition,
} from '@modules/booking/enums/booking-status.enum';
import { chain, isNil, omit } from 'lodash';
import { GetBookingsResponse } from '@modules/booking/responses/get-bookings.response';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { plainToInstance } from 'class-transformer';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { BookingCompletedEvent } from '@modules/booking/events/booking-completed.event';
import { ServiceEntity } from '@modules/service/entities/service.entity';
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
import { ms } from '@common/helpers/helper-fns';
import { CalculatePriceRequest } from '@modules/booking/requests/calculate-price.request';
import { CalculatePriceResponse } from '@modules/booking/responses/calculate-price.response';
import { PriceSnapshotDto } from '@modules/booking/dtos/price-snapshot.dto';
import { CacheService } from '@common/cache.service';
import { ServiceService } from '@modules/service/services/service.service';
import { ServiceDto } from '@modules/service/dtos/service.dto';

@Injectable()
export class BookingService {
  private readonly VAT_RATE = 0.15 as const;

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
    private readonly cacheService: CacheService,
    private readonly serviceService: ServiceService,
  ) {}

  async calculatePrice(
    request: CalculatePriceRequest,
  ): Promise<CalculatePriceResponse> {
    const cacheKey = `price_calc:${JSON.stringify(request)}`;
    const cachedResult =
      await this.cacheService.get<CalculatePriceResponse>(cacheKey);
    if (cachedResult) {
      return cachedResult;
    }

    try {
      const services = await this.serviceService.findBy({
        id: In(request.serviceIds),
      });

      if (services.length !== request.serviceIds.length) {
        throw new NotFoundException('One or more services were not found');
      }

      const subtotal = services.reduce(
        (sum, service) => sum + Number(service.price),
        0,
      );

      const promoResult = this._applyPromoDiscount(request.promoCode, subtotal);
      const priceAfterPromo = subtotal - promoResult.discount;

      const pointsResult = await this._applyPointsDiscount(
        request.pointsToRedeem,
        request.customerId,
        priceAfterPromo,
      );
      const priceAfterDiscounts = priceAfterPromo - pointsResult.discount;

      const vatAmount = this._calculateVat(priceAfterDiscounts);
      const total = priceAfterDiscounts + vatAmount;

      const response = this._buildPriceResponse({
        subtotal,
        total,
        vatAmount,
        services,
        promoResult,
        pointsResult,
      });

      await this.cacheService.set(cacheKey, response, ms('10m'));

      return response;
    } catch (error) {
      this.logger.error(
        `Error calculating price: ${error.message}`,
        error.stack,
      );

      throw error;
    }
  }

  async createBooking(createBookingRequest: CreateBookingRequest) {
    const { userId, barberId, shopId, branchId, serviceIds, startsAt, endsAt } =
      createBookingRequest;

    let { totalAmount } = createBookingRequest;

    if (dayjs(startsAt).isBefore(dayjs())) {
      throw new BadRequestException('Cannot book in the past');
    }

    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        const { barber, shop, branch, user } =
          await this.validateBookingParameters(
            entityManager,
            userId,
            barberId,
            shopId,
            branchId,
            startsAt,
            endsAt,
          );

        const { services, finalPrice, priceSnapshot } =
          await this.calculateBookingPrice(
            entityManager,
            serviceIds,
            totalAmount,
          );

        totalAmount = finalPrice;

        const totalDurationMinutes = services.reduce(
          (sum, service) => sum + service.averageDuration,
          0,
        );

        if (totalDurationMinutes <= 0) {
          throw new BadRequestException(
            'Invalid service duration. Please check the selected services.',
          );
        }

        if (
          dayjs(endsAt).diff(dayjs(startsAt), 'minute') != totalDurationMinutes
        ) {
          throw new BadRequestException(
            'End time does not match total service duration',
          );
        }

        const bookingEntity = BookingMapper.toEntity({
          ...createBookingRequest,
          totalAmount,
          user,
          startsAt,
          endsAt,
          barber,
          shop,
          branch,
          services,
          priceSnapshot,
        });

        const savedBooking = await entityManager.save(bookingEntity);

        await this.scheduleBookingJobs(savedBooking, barber.id);

        return {
          message: 'Booking created successfully',
          data: {
            bookingId: savedBooking.id,
          },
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
      .leftJoinAndSelect('booking.services', 'service')
      .select([
        'booking.id',
        'booking.startsAt',
        'booking.endsAt',
        'booking.status',
        'booking.totalAmount',

        'branch.id',
        'branch.street',
        'branch.city',
        'branch.buildingNumber',

        'shop.id',
        'shop.name',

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
      .addOrderBy('booking.startsAt', 'DESC');

    const bookings = await query.getMany();

    if (!bookings.length) {
      return [];
    }

    return chain(bookings)
      .groupBy((booking) => booking.status.toUpperCase())
      .mapValues((group) =>
        group.map((booking) => {
          return {
            ...omit(plainToInstance(BookingDto, booking), 'status'),
          };
        }),
      )
      .value() as any as GetBookingsResponse;
  }

  async getBookingDetails(userId: UUID, bookingId: UUID) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, user: { id: userId } },
      relations: ['branch', 'shop', 'services', 'barber'],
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

    if (dayjs(booking.startsAt).isAfter(dayjs())) {
      throw new BadRequestException('Booking date is in the future');
    }

    await this.bookingRepository.update(bookingId, {
      status: BookingStatusEnum.Completed,
      completedAt: dayjs().toDate(),
    });

    await this.eventEmitter.emitAsync(
      'booking.completed',
      new BookingCompletedEvent(
        plainToInstance(BookingDto, booking, { groups: ['internal'] }),
      ),
    );
  }

  async findById(bookingId: UUID): Promise<BookingDto> {
    const booking = await this.bookingRepository.findOne({
      where: {
        id: bookingId,
      },
      relations: ['user', 'user.referredBy', 'barber', 'branch'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return plainToInstance(BookingDto, booking, { groups: ['internal'] });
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
      .where('booking.barber_id = :barberId', { barberId })
      .andWhere('booking.startsAt BETWEEN :from AND :to', {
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
      .orderBy('booking.startsAt', 'DESC')
      .take(options.limit ? options.limit : 20)
      .skip(options.offset ? options.offset : 0)
      .getMany();

    const bookings = plainToInstance(BookingDto, entities, {
      excludeExtraneousValues: true,
      ...options.mapOptions,
    });

    return chain(bookings)
      .groupBy((booking) => dayjs(booking.startsAt).format('YYYY-MM-DD'))
      .mapValues((bookings) =>
        bookings.map((booking) => ({
          id: booking.id as UUID,
          startsAt: booking.startsAt,
          endsAt: booking.endsAt,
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
            token: booking.user.currentToken,
          },
          price: booking.totalAmount,
        })),
      )
      .value() as unknown as GetBarberBookingsResponse;
  }

  async cancelBooking(userId: UUID, bookingId: UUID, reason: string) {
    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        try {
          const booking = await entityManager.findOne(BookingEntity, {
            where: {
              id: bookingId,
              user: { id: userId },
              status: BookingStatusEnum.Confirmed,
            },
          });

          if (!booking) {
            throw new NotFoundException(
              'Booking not found or already cancelled',
            );
          }

          if (!isValidTransition(booking.status, BookingStatusEnum.Cancelled)) {
            throw new BadRequestException('Invalid status transition');
          }

          const rate = await this.settingsService.getSettingsByKey(
            'pointsToMoneyConversionRate',
          );

          if (typeof rate !== 'number' || rate <= 0) {
            throw new InternalServerErrorException(
              'Invalid points-to-money conversion rate',
            );
          }

          const pointsToAdd = Math.floor(booking.totalAmount / rate);

          const pointsEntity = await entityManager.findOne(PointsEntity, {
            where: { user: { id: userId } },
          });

          if (!pointsEntity) {
            throw new NotFoundException('User points not found');
          }

          await entityManager.update(
            BookingEntity,
            { id: bookingId },
            {
              status: BookingStatusEnum.Cancelled,
              cancellationReason: reason,
              cancelledAt: dayjs().toDate(),
              cancelledBy: userId,
            },
          );

          pointsEntity.points += pointsToAdd;
          await entityManager.save(pointsEntity);

          await entityManager.save(PointsTransactionsEntity, {
            user: { id: userId },
            pointsChange: pointsToAdd,
            type: PointsTransactionEnum.Earned,
            booking: { id: bookingId },
            description: `Booking with ID ${bookingId} was cancelled. Points credited.`,
          });

          this.logger.log(
            `Booking with ID ${bookingId} has been cancelled. User ${userId} was credited with ${pointsToAdd} points.`,
          );

          return { message: 'Booking cancelled successfully' };
        } catch (error) {
          this.logger.error(
            `Error cancelling booking with ID ${bookingId}: ${error.message}`,
            error.stack,
          );
          throw error;
        }
      },
    );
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

    if (booking.user.id !== userId) {
      throw new BadRequestException('Booking does not belong to you');
    }

    if (booking.status !== BookingStatusEnum.Confirmed) {
      throw new BadRequestException('Booking is not confirmed');
    }

    const reminderDate = dayjs(booking.startsAt).subtract(1, 'hour').toDate();

    await this.notificationQueue.add(
      'sendBookingReminder',
      {
        bookingId,
        token: user.currentToken,
      },
      { delay: reminderDate.getTime() - Date.now() },
    );
  }

  async checkBookingTimeout(bookingId: UUID, status: BookingStatusEnum) {
    if (status === BookingStatusEnum.Confirmed) {
      this.logger.warn(
        `Booking with ID ${bookingId} is confirmed, skipping timeout check.`,
      );
      return;
    }

    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        try {
          this.logger.log(
            `Booking with ID ${bookingId} has timed out and will be cancelled.`,
          );

          await entityManager.update(
            BookingEntity,
            { id: bookingId },
            {
              status: BookingStatusEnum.Cancelled,
              cancellationReason: 'Payment timeout',
              cancelledAt: dayjs().toDate(),
            },
          );

          this.logger.log(
            `Booking with ID ${bookingId} has been cancelled due to payment timeout.`,
          );

          return { message: 'Booking cancelled due to payment timeout' };
        } catch (error) {
          this.logger.error(
            `Error cancelling timed out booking with ID ${bookingId}: ${error.message}`,
            error.stack,
          );
          throw error;
        }
      },
    );
  }

  confirmBooking(userId: UUID, bookingId: UUID) {
    return this.bookingRepository.manager.transaction(async (entityManager) => {
      const booking = await entityManager.findOne(BookingEntity, {
        where: { id: bookingId, user: { id: userId } },
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status !== BookingStatusEnum.Pending) {
        throw new BadRequestException('Booking is not pending confirmation');
      }

      await entityManager.update(
        BookingEntity,
        { id: bookingId },
        { status: BookingStatusEnum.Confirmed },
      );

      this.logger.log(`Booking with ID ${bookingId} has been confirmed.`);

      return { message: 'Booking confirmed successfully' };
    });
  }

  private async validateBookingParameters(
    entityManager: any,
    userId: UUID,
    barberId: UUID,
    shopId: UUID,
    branchId: UUID,
    startsAt: Date,
    endsAt: Date,
  ) {
    const existingBooking = await entityManager
      .createQueryBuilder(BookingEntity, 'booking')
      .where({
        status: In([
          BookingStatusEnum.Completed,
          BookingStatusEnum.Confirmed,
          BookingStatusEnum.Pending,
        ]),
        barber: { id: barberId },
        branch: { id: branchId },
        user: { id: userId },
      })
      .andWhere('booking.startsAt < :endsAt', { endsAt })
      .andWhere('booking.endsAt > :startsAt', { startsAt })
      .setLock('pessimistic_write')
      .getOne();

    if (existingBooking) {
      throw new ConflictException('Booking already exists');
    }

    const [barber, shop, branch, user] = await Promise.all([
      this.barberService.findById(barberId),
      this.shopService.findById(shopId),
      this.branchService.findById(branchId, userId),
      this.userService.findById(userId, { groups: ['internal'] }),
    ]);

    if (
      !barber.available ||
      barber.workingHoursExclusions
        .some((exclusion) =>
          dayjs(startsAt).isBetween(exclusion.from, exclusion.to),
        )
        .valueOf()
    ) {
      throw new BadRequestException('Barber is not available');
    }

    if (barber.user.id === userId) {
      throw new BadRequestException('Barbers cannot book');
    }

    if (branch.shop.id !== shopId) {
      throw new BadRequestException('Branch does not belong to the shop');
    }

    const barberExists = branch.barbers.some((b) => b.id === barberId);
    if (!barberExists) {
      throw new BadRequestException('Barber does not work at this branch');
    }

    return { barber, shop, branch, user };
  }

  private async calculateBookingPrice(
    entityManager: any,
    serviceIds: UUID[],
    totalAmount: number,
  ) {
    const services = await entityManager.findBy(ServiceEntity, {
      id: In(serviceIds),
    });

    if (!services.length) {
      throw new NotFoundException('One or more services were not found');
    }

    const calculatedTotal = services.reduce(
      (sum, service) => parseFloat(String(service.price)) + sum,
      0,
    );

    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      throw new BadRequestException('Total amount mismatch. Please try again');
    }

    const vatRate = this.VAT_RATE;
    const vatAmount = calculatedTotal * vatRate;

    const round2 = (n: number) => parseFloat(n.toFixed(2));
    const roundedVatAmount = round2(vatAmount);
    const finalPrice = round2(calculatedTotal + roundedVatAmount);

    const priceSnapshot: PriceSnapshotDto = {
      subtotal: round2(calculatedTotal),
      promoDiscount: 0,
      pointsDiscount: 0,
      vatAmount: roundedVatAmount,
      vatRate,
      finalPrice,
      calculatedAt: dayjs().toISOString(),
    };

    return { services, finalPrice, priceSnapshot };
  }

  private async scheduleBookingJobs(
    bookingEntity: Partial<BookingEntity>,
    barberId: UUID,
  ) {
    await this.bookingQueue.add(
      'checkBookingTimeout',
      {
        bookingId: bookingEntity.id,
        status: bookingEntity.status,
      },
      { delay: ms('5m') },
    );

    const delayMs = Math.max(
      0,
      dayjs(`${bookingEntity.endsAt}`).diff(dayjs(), 'milliseconds'),
    );

    await this.bookingQueue.add(
      'markBookingAsCompleted',
      {
        bookingId: bookingEntity.id,
        barberId,
      },
      { delay: delayMs },
    );
  }

  private _applyPromoDiscount(
    promoCode: string | undefined,
    subtotal: number,
  ): { discount: number; details: any | null } {
    if (!promoCode) {
      return { discount: 0, details: null };
    }

    const upperCaseCode = promoCode.toUpperCase();
    let discount = 0;
    let details: any;

    if (upperCaseCode.includes('10')) {
      discount = subtotal * 0.1;
      details = {
        code: upperCaseCode,
        discountType: 'percentage',
        value: discount,
        description: '10% off services',
      };
    } else {
      discount = 15;
      details = {
        code: upperCaseCode,
        discountType: 'fixed',
        value: discount,
        description: '15 SAR off services',
      };
    }

    const finalDiscount = Math.min(subtotal, discount);

    return { discount: parseFloat(finalDiscount.toFixed(2)), details };
  }

  private async _applyPointsDiscount(
    pointsToRedeem: number | undefined,
    customerId: UUID | undefined,
    currentPrice: number,
  ): Promise<{ discount: number; details: any | null }> {
    if (!pointsToRedeem || pointsToRedeem <= 0) {
      return { discount: 0, details: null };
    }
    if (!customerId) {
      throw new BadRequestException(
        'customerId is required when redeeming points.',
      );
    }

    const pointsEntity = await this.bookingRepository.manager.findOne(
      PointsEntity,
      {
        where: { user: { id: customerId } },
      },
    );
    const userPoints = pointsEntity ? Number(pointsEntity.points) : 0;

    if (userPoints < pointsToRedeem) {
      throw new BadRequestException({
        error: 'INSUFFICIENT_POINTS',
        message: `Customer has only ${userPoints} points (requested ${pointsToRedeem})`,
        availablePoints: userPoints,
      });
    }

    const rateSetting = await this.settingsService.getSettingsByKey(
      'pointsToMoneyConversionRate',
    );
    const conversionRate = parseFloat(rateSetting);
    if (isNaN(conversionRate) || conversionRate <= 0) {
      throw new InternalServerErrorException(
        'Points conversion rate is invalid or not configured.',
      );
    }

    const pointsToUse = Math.floor(pointsToRedeem / 100) * 100;
    const pointsDiscountValue = pointsToUse * conversionRate;

    const finalDiscount = Math.min(currentPrice, pointsDiscountValue);

    const details = {
      used: pointsToUse,
      value: parseFloat(finalDiscount.toFixed(2)),
      remaining: userPoints - pointsToUse,
      conversionRate: `100 points = ${conversionRate * 100} SAR`,
    };

    return { discount: parseFloat(finalDiscount.toFixed(2)), details };
  }

  private _calculateVat(amount: number): number {
    const vatAmount = Math.max(0, amount) * this.VAT_RATE;
    return parseFloat(vatAmount.toFixed(2));
  }

  private _buildPriceResponse(context: {
    subtotal: number;
    total: number;
    vatAmount: number;
    services: ServiceDto[];
    promoResult: { discount: number; details: any | null };
    pointsResult: { discount: number; details: any | null };
  }): CalculatePriceResponse {
    const breakdown: any[] = [];

    context.services.forEach((service) =>
      breakdown.push({
        type: 'service',
        name: service.name,
        price: Number(service.price),
      }),
    );

    if (context.promoResult.details) {
      breakdown.push({
        type: 'discount',
        name: `Promo (${context.promoResult.details.code})`,
        value: -context.promoResult.discount,
      });
    }

    if (context.pointsResult.details) {
      breakdown.push({
        type: 'discount',
        name: 'Points Redeemed',
        value: -context.pointsResult.discount,
      });
    }

    if (context.vatAmount > 0) {
      breakdown.push({
        type: 'tax',
        name: `VAT (${this.VAT_RATE * 100}%)`,
        value: context.vatAmount,
      });
    }

    return {
      subtotal: parseFloat(context.subtotal.toFixed(2)),
      total: parseFloat(context.total.toFixed(2)),
      vat: { rate: this.VAT_RATE, amount: context.vatAmount },
      promo: context.promoResult.details,
      points: context.pointsResult.details,
      breakdown,
      currency: 'SAR',
      calculatedAt: dayjs().toISOString(),
    };
  }
}
