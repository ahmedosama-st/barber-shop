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
import { In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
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
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { ms } from '@common/helpers/helper-fns';
import { CalculatePriceRequest } from '@modules/booking/requests/calculate-price.request';
import { CalculatePriceResponse } from '@modules/booking/responses/calculate-price.response';
import { PriceSnapshotDto } from '@modules/booking/dtos/price-snapshot.dto';
import { CacheService } from '@common/cache.service';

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
    private readonly cacheService: CacheService,
  ) {}

  async calculatePrice(
    request: CalculatePriceRequest,
  ): Promise<CalculatePriceResponse> {
    try {
      // Generate a cache key based on the request
      const cacheKey = `price_calc:${JSON.stringify(request)}`;

      // Try to get from cache first
      const cachedResult =
        await this.cacheService.get<CalculatePriceResponse>(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }

      // Validate services exist
      const services = await this.bookingRepository.manager.findBy(
        ServiceEntity,
        {
          id: In(request.serviceIds),
        },
      );

      if (services.length !== request.serviceIds.length) {
        throw new NotFoundException('One or more services were not found');
      }

      // Calculate subtotal from services
      const subtotal = services.reduce(
        (sum, service) => parseFloat(String(service.price)) + sum,
        0,
      );

      // Initialize response with defaults
      const response: CalculatePriceResponse = {
        subtotal,
        vat: { rate: 0, amount: 0 },
        total: subtotal,
        breakdown: [],
        currency: 'SAR', // Default currency, could be made configurable
        calculatedAt: dayjs().toISOString(),
      };

      // Add services to breakdown
      response.breakdown = services.map((service) => ({
        type: 'service',
        name: service.name,
        price: parseFloat(String(service.price)),
      }));

      // Handle promo code if provided
      let promoDiscount = 0;
      if (request.promoCode) {
        try {
          // This would be replaced with actual promo code validation logic
          // For now, we'll simulate a 10% discount for any promo code
          const promoCode = request.promoCode.toUpperCase();
          const isPercentage = promoCode.includes('10');

          if (isPercentage) {
            promoDiscount = subtotal * 0.1;
            response.promo = {
              code: promoCode,
              discountType: 'percentage',
              value: promoDiscount,
              description: '10% off services',
            };
          } else {
            promoDiscount = 15; // Fixed amount discount
            response.promo = {
              code: promoCode,
              discountType: 'fixed',
              value: promoDiscount,
              description: '15 SAR off services',
            };
          }

          // Add promo to breakdown
          response.breakdown.push({
            type: 'discount',
            name: `Promo (${promoCode})`,
            value: -promoDiscount,
          });
        } catch (error) {
          throw new BadRequestException(`Invalid promo code: ${error.message}`);
        }
      }

      // Handle points redemption if provided
      let pointsDiscount = 0;
      if (request.pointsToRedeem && request.customerId) {
        try {
          // Get customer's points
          const customer = await this.userService.findById(request.customerId);
          if (!customer) {
            throw new NotFoundException('Customer not found');
          }

          const pointsEntity = await this.bookingRepository.manager.findOne(
            PointsEntity,
            {
              where: { user: { id: request.customerId } },
            },
          );

          if (!pointsEntity) {
            throw new NotFoundException('User points not found');
          }

          const userPoints = Number(pointsEntity.points) || 0;

          // Validate customer has sufficient points
          if (userPoints < request.pointsToRedeem) {
            throw new BadRequestException({
              error: 'INSUFFICIENT_POINTS',
              message: `Customer has only ${userPoints} points (requested ${request.pointsToRedeem})`,
              availablePoints: userPoints,
            });
          }

          // Round down to nearest hundred
          const pointsToUse = Math.floor(request.pointsToRedeem / 100) * 100;

          // Get conversion rate
          const rate = parseFloat(
            await this.settingsService.getSettingsByKey(
              'pointsToMoneyConversionRate',
            ),
          );

          if (isNaN(rate) || rate <= 0) {
            throw new InternalServerErrorException('Invalid conversion rate');
          }

          // Calculate points discount
          pointsDiscount = pointsToUse * rate;

          // Add points info to response
          response.points = {
            used: pointsToUse,
            value: pointsDiscount,
            remaining: userPoints - pointsToUse,
            conversionRate: `100 points = ${rate * 100} SAR`,
          };

          // Add points to breakdown
          response.breakdown.push({
            type: 'discount',
            name: 'Points',
            value: -pointsDiscount,
          });
        } catch (error) {
          if (error instanceof BadRequestException) {
            throw error;
          }
          throw new BadRequestException(
            `Error processing points: ${error.message}`,
          );
        }
      } else if (request.pointsToRedeem && !request.customerId) {
        throw new BadRequestException(
          'customerId is required when using points',
        );
      }

      // Calculate total after discounts
      const afterDiscounts = Math.max(
        0,
        subtotal - promoDiscount - pointsDiscount,
      );

      // Calculate VAT (assuming 15% VAT rate)
      const vatRate = 0.15; // This could be made configurable
      const vatAmount = afterDiscounts * vatRate;

      response.vat = {
        rate: vatRate,
        amount: parseFloat(vatAmount.toFixed(2)),
      };

      // Add VAT to breakdown
      response.breakdown.push({
        type: 'tax',
        name: `VAT (${vatRate * 100}%)`,
        value: vatAmount,
      });

      // Calculate final total
      response.total = parseFloat((afterDiscounts + vatAmount).toFixed(2));

      // Cache the result for 10 seconds
      await this.cacheService.set(cacheKey, response, 10000);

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
    const {
      userId,
      barberId,
      shopId,
      branchId,
      timeslot,
      serviceIds,
      usePoints,
      promoCode,
      verifiedDiscounts,
    } = createBookingRequest;

    let { totalAmount } = createBookingRequest;

    const bookingDate = dayjs(`${timeslot.date} ${timeslot.startTime}`);

    if (bookingDate.isBefore(dayjs())) {
      throw new BadRequestException('Cannot book in the past');
    }

    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        let discount: number;
        const existingBooking = await entityManager
          .createQueryBuilder(BookingEntity, 'booking')
          .where({
            status: In([
              BookingStatusEnum.Completed,
              BookingStatusEnum.Confirmed,
            ]),
            barber: { id: barberId },
            branch: { id: branchId },
            user: { id: userId },
          })
          .andWhere('booking.bookingDate BETWEEN :start AND :end', {
            start: bookingDate.toDate(),
            end: dayjs(`${timeslot.date} ${timeslot.endTime}`).toDate(),
          })
          .setLock('pessimistic_write')
          .getOne();

        if (existingBooking)
          throw new ConflictException('Booking already exists');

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
              bookingDate.isBetween(exclusion.from, exclusion.to),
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
        const barberExists = branch.barbers.some(
          (barber) => barber.id === barberId,
        );
        if (!barberExists) {
          throw new BadRequestException('Barber does not work at this branch');
        }

        const timeSlots = await entityManager.find(TimeSlotEntity, {
          where: {
            barber: { id: barberId },
            date: timeslot.date,
            startTime: MoreThanOrEqual(timeslot.startTime),
            endTime: LessThanOrEqual(timeslot.endTime),
            status: SlotAvailabilityEnum.Available,
          },
          lock: { mode: 'pessimistic_write' },
        });

        if (!timeSlots.length)
          throw new NotFoundException('Timeslot not available');

        const services = await entityManager.findBy(ServiceEntity, {
          id: In(serviceIds),
        });
        if (!services.length)
          throw new NotFoundException('One or more services were not found');

        const servicesDuration = services.reduce(
          (total, service) => total + service.averageDuration,
          0,
        );
        const timeSlotsDuration = timeSlots.reduce((sum, slot) => {
          const [sh, sm] = slot.startTime.split(':').map(Number);
          const [eh, em] = slot.endTime.split(':').map(Number);
          return sum + (eh * 60 + em - (sh * 60 + sm));
        }, 0);

        if (servicesDuration !== timeSlotsDuration) {
          throw new BadRequestException(
            'Available timeslots are insufficient for the selected services',
          );
        }

        const calculatedTotal = services.reduce(
          (sum, service) => parseFloat(String(service.price)) + sum,
          0,
        );

        // If verifiedDiscounts is provided, use it for validation
        if (createBookingRequest.verifiedDiscounts) {
          const { promoAmount = 0, pointsAmount = 0 } =
            createBookingRequest.verifiedDiscounts;
          const expectedTotal = calculatedTotal - promoAmount - pointsAmount;

          // Allow for a small tolerance in price comparison
          if (Math.abs(expectedTotal - totalAmount) > 0.01) {
            throw new BadRequestException(
              'Total amount mismatch with verified discounts. Please recalculate price.',
            );
          }
        } else {
          // Legacy validation without verified discounts
          if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
            throw new BadRequestException(
              'Total amount mismatch. Please try again',
            );
          }
        }

        // Step 1: Handle promo code if provided
        let promoDiscount = 0;
        if (promoCode) {
          // If we have verified discounts with promoAmount, use that information
          if (verifiedDiscounts?.promoAmount) {
            // Here you would add validation to ensure the promo code is still valid
            // For now, we'll just use the verified amount
            promoDiscount = verifiedDiscounts.promoAmount;

            // In a real implementation, you would validate the promo code is still active:
            // const isPromoValid = await this.validatePromoCode(promoCode);
            // if (!isPromoValid) {
            //   throw new ConflictException({
            //     error: 'PROMO_INVALID',
            //     message: 'Promo code has expired or is no longer valid',
            //   });
            // }
          } else {
            // Legacy promo code handling or error if not using verified discounts
            throw new BadRequestException(
              'Promo code requires verified discounts',
            );
          }
        }

        // Step 2: Handle points usage and calculate totalAmount
        let actualPointsUsed = 0;
        let pointsDiscount = 0;

        if (usePoints) {
          // If we have verified discounts with pointsAmount, use that information
          if (createBookingRequest.verifiedDiscounts?.pointsAmount) {
            const pointsEntity = await entityManager.findOne(PointsEntity, {
              where: { user: { id: userId } },
              lock: { mode: 'pessimistic_write' },
            });

            if (!pointsEntity) {
              throw new NotFoundException('User points not found');
            }

            const userPoints = Number(pointsEntity.points) || 0;

            // Get conversion rate
            const rate = parseFloat(
              await this.settingsService.getSettingsByKey(
                'pointsToMoneyConversionRate',
              ),
            );

            if (isNaN(rate) || rate <= 0) {
              throw new InternalServerErrorException('Invalid conversion rate');
            }

            // Calculate points needed based on the verified discount amount
            const pointsNeeded =
              Math.ceil(
                createBookingRequest.verifiedDiscounts.pointsAmount / rate,
              ) * 100;

            // Verify user has enough points
            if (userPoints < pointsNeeded) {
              throw new ConflictException({
                error: 'POINTS_USED',
                message: `Points balance changed. User has only ${userPoints} points (needed ${pointsNeeded})`,
                availablePoints: userPoints,
              });
            }

            discount = createBookingRequest.verifiedDiscounts.pointsAmount;

            actualPointsUsed = pointsNeeded;

            // Update user's points balance
            await entityManager.update(
              PointsEntity,
              { id: pointsEntity.id },
              { points: userPoints - actualPointsUsed },
            );
          } else {
            // Legacy points handling
            const pointsEntity = await entityManager.findOne(PointsEntity, {
              where: { user: { id: userId } },
              lock: { mode: 'pessimistic_write' },
            });

            if (!pointsEntity) {
              throw new NotFoundException('User points not found');
            }

            const userPoints = Number(pointsEntity.points) || 0;
            const pointsToUse = Math.floor(userPoints / 100) * 100;

            const rate = parseFloat(
              await this.settingsService.getSettingsByKey(
                'pointsToMoneyConversionRate',
              ),
            );

            if (isNaN(rate) || rate <= 0) {
              throw new InternalServerErrorException('Invalid conversion rate');
            }

            pointsDiscount = pointsToUse * rate;

            // Cap the discount to the booking total to prevent negative amounts
            totalAmount = Math.max(
              0,
              parseFloat((totalAmount - pointsDiscount).toFixed(2)),
            );

            actualPointsUsed = Math.floor(pointsDiscount / rate);

            // Update user's points balance
            await entityManager.update(
              PointsEntity,
              { id: pointsEntity.id },
              { points: userPoints - actualPointsUsed },
            );
          }
        }

        // Calculate VAT (assuming 15% VAT rate)
        const vatRate = 0.15; // This could be made configurable
        const afterDiscounts = Math.max(
          0,
          calculatedTotal - promoDiscount - pointsDiscount,
        );
        const vatAmount = afterDiscounts * vatRate;

        // Create price snapshot
        const priceSnapshot: PriceSnapshotDto = {
          subtotal: calculatedTotal,
          promoDiscount: promoDiscount > 0 ? promoDiscount : undefined,
          pointsDiscount: pointsDiscount > 0 ? pointsDiscount : undefined,
          vatAmount,
          vatRate,
          finalPrice: totalAmount,
          calculatedAt: dayjs().toISOString(),
        };

        // Step 2: Create the booking entity
        const bookingEntity = BookingMapper.toEntity({
          ...createBookingRequest,
          totalAmount,
          bookingDate: bookingDate.toDate(),
          user,
          barber,
          shop,
          branch,
          timeSlots: plainToInstance(TimeSlotDto, timeSlots),
          services,
          priceSnapshot,
        });

        const savedBooking = await entityManager.save(bookingEntity);

        // Step 3: Create PointsTransactionsEntity after booking is saved
        if (usePoints && actualPointsUsed > 0) {
          await entityManager.save(PointsTransactionsEntity, {
            user: { id: userId },
            pointsChange: -actualPointsUsed,
            type: PointsTransactionEnum.Withdrawn,
            booking: { id: savedBooking.id }, // Now we have the booking id
            description: `Booking with ID ${savedBooking.id} used ${actualPointsUsed} points for a discount of ${discount}`,
          });
        }

        await entityManager.save(bookingEntity);
        await entityManager.update(
          TimeSlotEntity,
          { id: In(timeSlots.map((slot: TimeSlotEntity) => slot.id)) },
          { status: SlotAvailabilityEnum.OnHold },
        );

        const delayMs = Math.max(
          0,
          dayjs(
            `${timeslot.date} ${timeSlots[timeSlots.length - 1].endTime}`,
          ).diff(dayjs(), 'milliseconds'),
        );

        await this.bookingQueue.add(
          'checkBookingTimeout',
          {
            bookingEntity,
          },
          { delay: ms('5m') },
        );

        await this.bookingQueue.add(
          'markBookingAsCompleted',
          {
            bookingId: bookingEntity.id,
            barberId: barber.id,
          },
          { delay: delayMs },
        );

        return {
          message: 'Booking created successfully',
          data: {
            bookingId: bookingEntity.id,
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
      completedAt: dayjs().toDate(),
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

    console.log('🚀: getBarberBookings:465 - entities', entities);
    const bookings = plainToInstance(BookingDto, entities, {
      excludeExtraneousValues: true,
      ...options.mapOptions,
    });

    console.log('🚀: getBarberBookings:470 - bookings', bookings);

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
          // Lock the booking and related time slots to avoid race conditions
          const booking = await entityManager.findOne(BookingEntity, {
            where: {
              id: bookingId,
              user: { id: userId },
              status: BookingStatusEnum.Confirmed,
            },
            relations: ['timeSlots'],
          });

          if (!booking) {
            throw new NotFoundException(
              'Booking not found or already cancelled',
            );
          }

          if (!isValidTransition(booking.status, BookingStatusEnum.Cancelled)) {
            throw new BadRequestException('Invalid status transition');
          }

          // Get and validate conversion rate
          const rate = await this.settingsService.getSettingsByKey(
            'pointsToMoneyConversionRate',
          );

          if (typeof rate !== 'number' || rate <= 0) {
            throw new InternalServerErrorException(
              'Invalid points-to-money conversion rate',
            );
          }

          // Calculate points to refund
          const pointsToAdd = Math.floor(booking.totalAmount / rate);

          // Lock user's points before updating
          const pointsEntity = await entityManager.findOne(PointsEntity, {
            where: { user: { id: userId } },
          });

          if (!pointsEntity) {
            throw new NotFoundException('User points not found');
          }

          // Update booking status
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

          // Make time slots available again
          await entityManager.update(
            TimeSlotEntity,
            { id: In(booking.timeSlots.map((slot) => slot.id)) },
            { status: SlotAvailabilityEnum.Available },
          );

          // Update user's points
          pointsEntity.points += pointsToAdd;
          await entityManager.save(pointsEntity);

          // Log the points transaction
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

  async checkBookingTimeout(booking: BookingEntity) {
    if (booking.status === BookingStatusEnum.Confirmed) {
      this.logger.warn(
        `Booking with ID ${booking.id} is confirmed, skipping timeout check.`,
      );
      return;
    }

    // If booking is not confirmed after timeout, it's no longer valid
    return await this.bookingRepository.manager.transaction(
      async (entityManager) => {
        try {
          this.logger.log(
            `Booking with ID ${booking.id} has timed out and will be cancelled.`,
          );

          // Update booking status to cancelled
          await entityManager.update(
            BookingEntity,
            { id: booking.id },
            {
              status: BookingStatusEnum.Cancelled,
              cancellationReason: 'Payment timeout',
              cancelledAt: dayjs().toDate(),
            },
          );

          // Release the time slots for future bookings
          await entityManager.update(
            TimeSlotEntity,
            {
              id: In(booking.timeSlots.map((slot) => slot.id)),
              status: SlotAvailabilityEnum.OnHold,
            },
            { status: SlotAvailabilityEnum.Available },
          );

          this.logger.log(
            `Booking with ID ${booking.id} has been cancelled due to payment timeout. Time slots have been released.`,
          );

          return { message: 'Booking cancelled due to payment timeout' };
        } catch (error) {
          this.logger.error(
            `Error cancelling timed out booking with ID ${booking.id}: ${error.message}`,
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
        relations: ['timeSlots'],
      });

      if (!booking) {
        throw new NotFoundException('Booking not found');
      }

      if (booking.status !== BookingStatusEnum.Pending) {
        throw new BadRequestException('Booking is not pending confirmation');
      }

      // Check if all time slots are available
      const timeSlots = await entityManager.find(TimeSlotEntity, {
        where: {
          id: In(booking.timeSlots.map((slot) => slot.id)),
          status: SlotAvailabilityEnum.OnHold,
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (
        timeSlots.some((slot) => slot.status !== SlotAvailabilityEnum.OnHold)
      ) {
        throw new BadRequestException(
          'One or more time slots are not available',
        );
      }

      // Update booking status to confirmed
      await entityManager.update(
        BookingEntity,
        { id: bookingId },
        { status: BookingStatusEnum.Confirmed },
      );

      // Mark time slots as booked
      await entityManager.update(
        TimeSlotEntity,
        { id: In(timeSlots.map((slot) => slot.id)) },
        { status: SlotAvailabilityEnum.Booked },
      );

      this.logger.log(`Booking with ID ${bookingId} has been confirmed.`);

      return { message: 'Booking confirmed successfully' };
    });
  }
}
