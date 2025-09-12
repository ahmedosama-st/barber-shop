import * as bcrypt from 'bcrypt';
import { KSA_TIMEZONE, QUEUES } from '@common/constants';
import { LoggerService } from '@common/logger.service';
import { UUID } from '@common/types/uuid.type';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { BookingService } from '@modules/booking/services/booking.service';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { v4 } from 'uuid';
import dayjs from 'dayjs';
import { flatMap, get, map, uniq } from 'lodash';
import {
  Between,
  EntityManager,
  FindOneOptions,
  In,
  Repository,
} from 'typeorm';
import { CreateBarberRequest } from '@modules/barber/requests/create-barber.request';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { SettingsService } from '@modules/settings/services/settings.service';
import { UpdateBarberRequest } from '../requests/update-barber.request';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';
import { WorkingHourExclusionMapper } from '@modules/working-hours/mappers/working-hour-exclusion.mapper';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';
import { UpdateBarberWorkingHoursRequest } from '@modules/barber/requests/update-barber-working-hours.request';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberVacationRequest } from '@modules/barber/requests/barber-vacation.request';
import {
  SpecializationOperation,
  UpdateBarberSpecializationRequest,
} from '@modules/barber/requests/update-barber-specialization.request';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { BarberUpdateMapper } from '@modules/barber/mappers/barber-update.mapper';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { AvailableSlot } from '@modules/barber/types/available-slot.interface';
import { DaysEnum } from '@common/enums/days.enum';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

// Extend dayjs with plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(BarberEntity)
    private barberRepository: Repository<BarberEntity>,
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly logger: LoggerService,
    @Inject(forwardRef(() => BookingService))
    private readonly bookingService: BookingService,
    @InjectQueue(QUEUES.notifications)
    private readonly notificationQueue: Queue,
    @InjectQueue(QUEUES.barbers)
    private readonly barberQueue: Queue,
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
    private readonly settingsService: SettingsService,
    private readonly exclusionRepository: WorkingHourExclusionRepository,
    private readonly workingHourService: WorkingHoursService,
  ) {}

  async findById(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['user', 'branch', 'specializations', 'workingHours'],
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    barber.workingHoursExclusions = await this.exclusionRepository.find({
      where: {
        entityType: 'BarberEntity',
        entityId: barberId,
      },
    });

    return plainToInstance(BarberDto, barber, { groups: ['internal'] });
  }

  async findOneBy(options: FindOneOptions) {
    const barber = await this.barberRepository.findOne(options);

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return plainToInstance(BarberDto, barber);
  }

  async updateRating(barberId: UUID, rating: number) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    barber.rating = rating;

    return this.barberRepository.save(barber);
  }

  async getShift(barberId: UUID) {
    const { workingHours } = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['workingHours'],
    });

    if (!workingHours) {
      throw new NotFoundException('Barber not found');
    }

    return plainToInstance(WorkingHourDto, workingHours, {
      excludeExtraneousValues: true,
    });
  }

  async applyForVacation(
    barberId: UUID,
    { from, to }: BarberVacationRequest,
  ): Promise<{ message: string }> {
    return await this.barberRepository.manager.transaction(
      async (entityManager: EntityManager) => {
        const exclusion = await this.exclusionRepository.findOne({
          where: {
            entityType: 'BarberEntity',
            entityId: barberId,
            from,
            to,
          },
        });

        if (exclusion) {
          this.logger.log(`Vacation is already applied for barber ${barberId}`);
          return {
            message: 'This vacation is already applied',
          };
        }

        await this.exclusionRepository.save(
          WorkingHourExclusionMapper.toEntity({
            entityType: 'BarberEntity',
            entityId: barberId,
            from,
            to,
            owner: plainToInstance(BarberDto, { id: barberId }),
            startTime: '00:00:00',
            endTime: '23:59:59',
          } as WorkingHourExclusionDto),
        );

        const upcomingBookings = await this.bookingService.getBarberBookings(
          barberId,
          {
            status: BookingStatusEnum.Confirmed,
            from,
            to,
            mapOptions: { groups: ['internal'] },
          },
        );

        const today = dayjs().startOf('day');

        const penaltyThreshold = await this.settingsService.getSettingsByKey(
          'bookingDaysPenaltyThreshold',
        );

        const bookingIds = Object.entries(upcomingBookings).flatMap(
          ([date, bookings]) => {
            const bookingDate = dayjs(date);
            return bookingDate.isSameOrAfter(today) &&
              bookingDate.diff(today, 'day') <= penaltyThreshold
              ? bookings.map((b) => b.id)
              : [];
          },
        );
        let bookingsToCancel: UUID[] = [];
        let customerTokens: string[] = [];

        if (Object.keys(upcomingBookings).length) {
          bookingsToCancel = flatMap(upcomingBookings, (booking) =>
            map(booking, 'id'),
          );
          customerTokens = flatMap(upcomingBookings, (dayBookings) =>
            uniq(
              flatMap(dayBookings, (booking) =>
                get(booking, 'customer.token', []),
              ),
            ),
          );
        }

        if (bookingsToCancel.length) {
          this.logger.log(
            `Barber ${barberId} cancelled bookings ${bookingsToCancel.join(', ')}`,
          );
          await entityManager.update(
            this.bookingRepository.target,
            { id: In(bookingsToCancel) },
            {
              status: BookingStatusEnum.Cancelled,
              cancellationReason: 'Barber cancelled',
              cancelledBy: barberId,
              cancelledAt: dayjs().toDate(),
            },
          );
        }

        if (customerTokens.length) {
          this.logger.log(
            `Notifying users with tokens ${customerTokens.join(', ')}`,
          );
          try {
            await this.notificationQueue.add(
              'notifyCustomersAboutCancellation',
              {
                tokens: customerTokens,
                notification: {
                  title: 'Your booking was cancelled',
                  body: 'Your barber has cancelled the booking, please book again',
                },
              },
            );
          } catch (error) {
            this.logger.error('Failed to enqueue customer notification', error);
            throw new BadRequestException('Something went wrong');
          }
        }

        await this.barberQueue.addBulk([
          {
            name: 'setBarberToUnAvailable',
            data: { from, to, barberId },
            opts: { delay: new Date(from).getTime() - Date.now() },
          },
          {
            name: 'setBarberToAvailable',
            data: { barberId },
            opts: { delay: new Date(to).getTime() - Date.now() },
          },
          {
            name: 'deductBarberPoints',
            data: { barberId, bookingIds },
          },
        ]);

        this.logger.log(
          `Barber ${barberId} is out for vacation from ${from} to ${to}`,
        );

        return {
          message: 'Vacation applied successfully',
        };
      },
    );
  }

  async create(
    createBarberRequest: CreateBarberRequest,
  ): Promise<BarberEntity> {
    let createdBarber: BarberEntity;

    await this.barberRepository.manager.transaction(async (manager) => {
      const branch = await manager.findOne(this.branchRepository.target, {
        where: { id: createBarberRequest.branchId },
      });

      if (!branch) {
        throw new NotFoundException('Branch not found');
      }

      const userExists = await manager.exists(UserEntity, {
        where: [
          { email: createBarberRequest.email },
          { phoneNumber: createBarberRequest.phoneNumber },
        ],
      });

      if (userExists) {
        throw new ConflictException('User already exists');
      }

      const user = await manager.save(
        UserEntity,
        UserMapper.toEntity({
          email: createBarberRequest.email,
          phoneNumber: createBarberRequest.phoneNumber,
          countryCode: createBarberRequest.countryCode,
          password: await bcrypt.hash(createBarberRequest.password, 10),
          username: createBarberRequest.name,
          role: createBarberRequest.role,
          isActive: true,
        }),
      );

      await manager.save(PointsEntity, user.points);

      const barberEntity = new BarberEntity();
      barberEntity.id = v4() as UUID;
      barberEntity.experience_years = createBarberRequest.yearsOfExperience;
      barberEntity.rating = 0;
      barberEntity.available = true;
      barberEntity.user = user;
      barberEntity.branch = branch;

      createdBarber = await manager.save(BarberEntity, barberEntity);
    });

    return createdBarber;
  }
  async findAll() {
    return plainToInstance(
      BarberDto,
      await this.barberRepository.find({
        relations: ['workingHours', 'specializations', 'branch', 'user'],
      }),
      {
        excludeExtraneousValues: true,
      },
    );
  }

  async delete(barberId: UUID): Promise<void> {
    await this.barberRepository.manager.transaction(
      async (transactionManager) => {
        const barber = await transactionManager.findOne(BarberEntity, {
          where: { id: barberId },
          relations: ['user', 'specializations', 'workingHours'],
        });

        barber.workingHoursExclusions = await this.exclusionRepository.find({
          where: {
            entityType: 'BarberEntity',
            entityId: barberId,
          },
        });

        if (!barber) {
          throw new NotFoundException('Barber not found');
        }

        if (barber.specializations?.length) {
          await transactionManager.remove(barber.specializations);
        }

        if (barber.workingHours?.length) {
          await transactionManager.remove(barber.workingHours);
        }

        if (barber.workingHoursExclusions?.length) {
          await this.exclusionRepository.remove(barber.workingHoursExclusions);
        }

        if (barber.user) {
          await transactionManager.remove(barber.user);
        }

        await transactionManager.remove(barber);
      },
    );
  }

  async update(barberId: UUID, updateBarberRequest: UpdateBarberRequest) {
    return await this.barberRepository.manager.transaction(async (em) => {
      const barber = await this.findBarberWithRelations(em, barberId);

      const { userUpdates, barberUpdates } = await this.prepareUpdates(
        em,
        updateBarberRequest,
      );

      await this.performUpdates(em, barber, userUpdates, barberUpdates);

      return this.getUpdatedBarber(em, barberId);
    });
  }

  async findBarberWorkingHours(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['workingHours'],
    });

    if (!barber) {
      throw new NotFoundException(
        'Barber Not Found',
        `Barber with id ${barberId} not found`,
      );
    }

    return plainToInstance(WorkingHourDto, barber.workingHours, {
      excludeExtraneousValues: true,
    });
  }

  async findBarberWorkingHourExclusions(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException(
        'Barber Not Found',
        `Barber with id ${barberId} not found`,
      );
    }

    const exclusions = await this.exclusionRepository.find({
      where: {
        entityType: 'BarberEntity',
        entityId: barberId,
      },
    });

    return plainToInstance(WorkingHourExclusionDto, exclusions, {
      excludeExtraneousValues: true,
    });
  }

  async updateBarberWorkingHours(
    barberId: UUID,
    updateBarberWorkingHoursRequest: UpdateBarberWorkingHoursRequest,
  ) {
    const { operation, workingHourIds } = updateBarberWorkingHoursRequest;

    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['workingHours'],
    });

    if (!barber) {
      throw new NotFoundException(
        'Barber not found',
        `Barber with id ${barberId} not found`,
      );
    }

    const workingHours = (
      await this.workingHourService.findBy({
        id: In(workingHourIds),
      })
    ).map(WorkingHourMapper.toEntity) as WorkingHourEntity[];

    const foundWorkingHourIds = new Set(workingHours.map((s) => s.id));
    const missingIds = workingHourIds.filter(
      (id) => !foundWorkingHourIds.has(id),
    );

    if (missingIds.length > 0) {
      throw new NotFoundException(
        'Some working hours not found',
        `Working hours with IDs [${missingIds.join(', ')}] not found.`,
      );
    }

    switch (operation) {
      case 'attach': {
        const existingIds = new Set(barber.workingHours.map((s) => s.id));
        const newWorkingHours = workingHours.filter(
          (s) => !existingIds.has(s.id),
        );

        if (newWorkingHours.length === 0) {
          return;
        }

        barber.workingHours = [...barber.workingHours, ...newWorkingHours];
        break;
      }

      case 'detach': {
        const detachIds = new Set(workingHourIds);
        barber.workingHours = barber.workingHours.filter(
          (s) => !detachIds.has(s.id),
        );
        break;
      }

      default:
        throw new BadRequestException(`Invalid operation: ${operation}`);
    }

    await this.barberRepository.save(barber);
  }

  async findServicesByBarberId(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['specializations'],
    });

    if (!barber) {
      throw new NotFoundException(
        'Barber Not Found',
        `Barber with id ${barberId} not found`,
      );
    }

    if (!barber.specializations || barber.specializations.length === 0) {
      throw new NotFoundException(
        'Services Not Found',
        `No services found for barber with id ${barberId}`,
      );
    }

    return plainToInstance(BarberSpecializationDto, barber.specializations, {
      excludeExtraneousValues: true,
    });
  }

  async updateBarberSpecialization(
    barberId: UUID,
    updateBarberSpecializationRequest: UpdateBarberSpecializationRequest,
  ) {
    const { operation, yearsOfExperience, priceOverride, serviceId } =
      updateBarberSpecializationRequest;

    return await this.barberRepository.manager.transaction(
      async (entityManager: EntityManager) => {
        const barber = await entityManager.findOne(BarberEntity, {
          where: { id: barberId },
          relations: ['specializations'],
        });

        if (!barber) {
          throw new NotFoundException(
            'Barber Not Found',
            `Barber with id ${barberId} not found`,
          );
        }

        const serviceEntity = await entityManager.findOne(ServiceEntity, {
          where: { id: serviceId },
        });

        if (!serviceEntity) {
          throw new NotFoundException(
            'Service Not Found',
            `Service with id ${serviceId} not found`,
          );
        }

        if (operation === SpecializationOperation.ADD) {
          const existingSpecialization = await entityManager.findOne(
            BarberSpecializationEntity,
            {
              where: {
                barber: { id: barberId },
                service: { id: serviceId },
              },
            },
          );

          if (existingSpecialization) {
            throw new BadRequestException(
              'Specialization already exists',
              `Barber already has specialization for service ${serviceId}`,
            );
          }

          const newSpecialization = BarberSpecializationMapper.toEntity({
            yearsOfExperience,
            priceOverride,
            service: plainToInstance(ServiceDto, serviceEntity),
          } as BarberSpecializationDto);

          (newSpecialization as BarberSpecializationEntity).barber = barber;

          await entityManager.save(
            BarberSpecializationEntity,
            newSpecialization,
          );

          return {
            message: 'Successfully added specialization to barber',
          };
        } else if (operation === SpecializationOperation.DELETE) {
          const specializationToRemove = await entityManager.findOne(
            BarberSpecializationEntity,
            {
              where: {
                barber: { id: barberId },
                service: { id: serviceId },
              },
            },
          );

          if (!specializationToRemove) {
            throw new NotFoundException(
              'Specialization not found',
              `No specialization found for barber ${barberId} and service ${serviceId}`,
            );
          }

          await entityManager.remove(
            BarberSpecializationEntity,
            specializationToRemove,
          );

          return {
            message: 'Successfully deleted specialization from barber',
          };
        } else {
          throw new BadRequestException(`Invalid operation: ${operation}`);
        }
      },
    );
  }

  /**
   * Get available time slots for a barber in KSA timezone
   */
  async getAvailableTimeSlots(
    request: GetBarberScheduleRequest,
  ): Promise<AvailableSlot[]> {
    const { barberId, date, duration } = request;

    const ksaDate = dayjs.tz(date, KSA_TIMEZONE);

    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: ['workingHours'],
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    const dayOfWeek = ksaDate.format('dddd').toUpperCase() as DaysEnum;
    const workingHours = barber.workingHours.find(
      (wh) =>
        wh.day === dayOfWeek && this.isWorkingHourActive(wh, ksaDate.toDate()),
    );

    if (!workingHours || !workingHours.startTime || !workingHours.endTime) {
      return [];
    }

    const isExcluded = await this.checkWorkingHourExclusions(
      barberId,
      ksaDate.toDate(),
      workingHours,
    );
    if (isExcluded) {
      return [];
    }

    /* ---------- NEW: determine the earliest moment we can start offering slots ---------- */
    const divider =
      await this.settingsService.getSettingsByKey('bookingDivider');
    let effectiveStartTime = workingHours.startTime; // HH:mm:ss
    const nowKSA = dayjs().tz(KSA_TIMEZONE);

    if (ksaDate.isSame(nowKSA, 'day')) {
      // today – do not show past time slots
      const [startHr, startMin] = workingHours.startTime.split(':').map(Number);
      const workStartToday = ksaDate
        .clone()
        .set('hour', startHr)
        .set('minute', startMin)
        .set('second', 0)
        .set('millisecond', 0);

      if (nowKSA.isAfter(workStartToday)) {
        // round current time **up** to the next divider (e.g. 5-minute) boundary
        const minutesFromMidnight = nowKSA.hour() * 60 + nowKSA.minute();
        const roundedMinutes =
          Math.ceil(minutesFromMidnight / divider) * divider;

        const roundedNow = ksaDate
          .clone()
          .startOf('day')
          .add(roundedMinutes, 'minute');

        // if rounded “now” is still before the working-hours end we use it
        if (
          roundedNow.isBefore(
            ksaDate
              .clone()
              .set('hour', Number(workingHours.endTime.split(':')[0]))
              .set('minute', Number(workingHours.endTime.split(':')[1])),
          )
        ) {
          effectiveStartTime = roundedNow.format('HH:mm:ss');
        } else {
          // current time already after end of shift
          return [];
        }
      }
    }
    /* ------------------------------------------------------------------------- */

    const dayStartKSA = ksaDate.startOf('day');
    const dayEndKSA = ksaDate.endOf('day');

    const existingBookings = await this.bookingRepository.find({
      where: {
        barber: { id: barberId },
        startsAt: Between(dayStartKSA.utc().toDate(), dayEndKSA.utc().toDate()),
        status: In(['Pending', 'Confirmed']),
      },
      order: { startsAt: 'ASC' },
    });

    // use effectiveStartTime instead of shift’s original start
    const allSlots = this.generateTimeSlots(
      effectiveStartTime,
      workingHours.endTime,
      divider,
      ksaDate.toDate(),
    );

    return this.filterAvailableSlots(allSlots, existingBookings, duration);
  }

  async getFormattedAvailableTimeSlots(
    request: GetBarberScheduleRequest,
  ): Promise<string[]> {
    const slots = await this.getAvailableTimeSlots(request);

    return slots.map((slot) => this.formatKsaTime(slot.startTime));
  }

  async getNextAvailableSlot(
    barberId: UUID,
    duration: number,
    branchId?: UUID,
  ): Promise<string | null> {
    const today = dayjs().tz(KSA_TIMEZONE);

    for (let i = 0; i < 7; i++) {
      const checkDate = today.add(i, 'days').toDate();

      const availableSlots = await this.getAvailableTimeSlots({
        barberId,
        date: checkDate,
        duration,
        branchId,
      });

      if (availableSlots.length > 0) {
        return this.formatKsaTime(availableSlots[0].startTime);
      }
    }

    return null;
  }

  private isWorkingHourActive(
    workingHour: WorkingHourEntity,
    date: Date,
  ): boolean {
    const currentDate = dayjs.tz(date, KSA_TIMEZONE);
    const fromDate = dayjs.tz(workingHour.from, KSA_TIMEZONE);
    const toDate = workingHour.to
      ? dayjs.tz(workingHour.to, KSA_TIMEZONE)
      : null;

    if (currentDate.isBefore(fromDate, 'day')) {
      return false;
    }

    return !(toDate && currentDate.isAfter(toDate, 'day'));
  }

  private generateTimeSlots(
    startTime: string,
    endTime: string,
    intervalMinutes: number,
    baseDate: Date,
  ): AvailableSlot[] {
    const slots: AvailableSlot[] = [];

    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    let currentTime = dayjs
      .tz(baseDate, KSA_TIMEZONE)
      .set('hour', startHours)
      .set('minute', startMinutes)
      .set('second', 0)
      .set('millisecond', 0);

    const endTimeObj = dayjs
      .tz(baseDate, KSA_TIMEZONE)
      .set('hour', endHours)
      .set('minute', endMinutes)
      .set('second', 0)
      .set('millisecond', 0);

    while (currentTime.isBefore(endTimeObj)) {
      const slotStart = currentTime.clone();
      const slotEnd = currentTime.add(intervalMinutes, 'minute');

      if (slotEnd.isAfter(endTimeObj)) {
        break;
      }

      slots.push({
        startTime: slotStart.toDate(),
        endTime: slotEnd.toDate(),
      });

      currentTime = currentTime.add(intervalMinutes, 'minute');
    }

    return slots;
  }

  private async filterAvailableSlots(
    allSlots: AvailableSlot[],
    existingBookings: BookingEntity[],
    requiredDuration: number,
  ): Promise<AvailableSlot[]> {
    const availableSlots: AvailableSlot[] = [];
    const requiredSlotsCount = Math.ceil(
      requiredDuration /
        (await this.settingsService.getSettingsByKey('bookingDivider')),
    );

    for (let i = 0; i <= allSlots.length - requiredSlotsCount; i++) {
      const potentialSlotGroup = allSlots.slice(i, i + requiredSlotsCount);

      const isConsecutive = this.areSlotsConsecutive(potentialSlotGroup);

      if (!isConsecutive) {
        continue;
      }

      const isAvailable = this.isSlotGroupAvailable(
        potentialSlotGroup,
        existingBookings,
      );

      if (isAvailable) {
        availableSlots.push({
          startTime: potentialSlotGroup[0].startTime,
          endTime: potentialSlotGroup[potentialSlotGroup.length - 1].endTime,
        });
      }
    }

    return availableSlots;
  }

  private areSlotsConsecutive(slots: AvailableSlot[]): boolean {
    for (let i = 1; i < slots.length; i++) {
      const currentSlotEnd = dayjs(slots[i - 1].endTime);
      const nextSlotStart = dayjs(slots[i].startTime);

      if (!currentSlotEnd.isSame(nextSlotStart)) {
        return false;
      }
    }
    return true;
  }

  private isSlotGroupAvailable(
    slotGroup: AvailableSlot[],
    existingBookings: BookingEntity[],
  ): boolean {
    const groupStart = dayjs(slotGroup[0].startTime);
    const groupEnd = dayjs(slotGroup[slotGroup.length - 1].endTime);

    for (const booking of existingBookings) {
      const bookingStart = dayjs(booking.startsAt).tz(KSA_TIMEZONE);
      const bookingEnd = dayjs(booking.endsAt).tz(KSA_TIMEZONE);

      if (
        (groupStart.isBefore(bookingEnd) && groupEnd.isAfter(bookingStart)) ||
        (bookingStart.isBefore(groupEnd) && bookingEnd.isAfter(groupStart))
      ) {
        return false;
      }
    }

    return true;
  }

  private async checkWorkingHourExclusions(
    barberId: UUID,
    date: Date,
    workingHours: WorkingHourEntity,
  ): Promise<boolean> {
    const exclusions = await this.exclusionRepository.find({
      where: {
        entityType: 'BarberEntity',
        entityId: barberId,
      },
    });

    const currentDate = dayjs.tz(date, KSA_TIMEZONE);

    for (const exclusion of exclusions) {
      const exclusionFrom = dayjs.tz(exclusion.from, KSA_TIMEZONE);
      const exclusionTo = dayjs.tz(exclusion.to, KSA_TIMEZONE);

      if (currentDate.isBetween(exclusionFrom, exclusionTo, 'day', '[]')) {
        if (!(exclusion.startTime && exclusion.endTime)) {
          return true;
        }
        const exclusionStartTime = exclusion.startTime;
        const exclusionEndTime = exclusion.endTime;

        if (
          exclusionStartTime <= workingHours.startTime &&
          exclusionEndTime >= workingHours.endTime
        ) {
          return true;
        }
      }
    }

    return false;
  }

  private formatKsaTime(date: Date): string {
    return dayjs.tz(date, KSA_TIMEZONE).format('YYYY-MM-DD HH:mm');
  }

  private async findBarberWithRelations(em: any, barberId: UUID) {
    const barber = await em.findOne(BarberEntity, {
      where: { id: barberId },
      relations: ['user', 'branch'],
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return barber;
  }

  private async prepareUpdates(em: any, request: UpdateBarberRequest) {
    const userUpdates = BarberUpdateMapper.mapToUserUpdates(request);

    let branch: BranchEntity | undefined;
    if (request.branchId !== undefined) {
      branch = await this.findBranch(em, request.branchId);
    }

    const barberUpdates = BarberUpdateMapper.mapToBarberUpdates(
      request,
      branch,
    );

    return { userUpdates, barberUpdates };
  }

  private async findBranch(em: any, branchId: UUID) {
    const branch = await em.findOne(BranchEntity, {
      where: { id: branchId },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    return branch;
  }

  private async performUpdates(
    em: any,
    barber: BarberEntity,
    userUpdates: Partial<UserEntity>,
    barberUpdates: Partial<BarberEntity>,
  ) {
    const updatePromises = [];

    if (Object.keys(userUpdates).length > 0) {
      updatePromises.push(
        em.update(UserEntity, { id: barber.user.id }, userUpdates),
      );
    }

    if (Object.keys(barberUpdates).length > 0) {
      updatePromises.push(
        em.update(BarberEntity, { id: barber.id }, barberUpdates),
      );
    }

    await Promise.all(updatePromises);
  }

  private async getUpdatedBarber(em: any, barberId: UUID) {
    const updatedBarber = await em.findOne(BarberEntity, {
      where: { id: barberId },
      relations: ['user', 'branch', 'specializations', 'workingHours'],
    });

    return plainToInstance(BarberDto, updatedBarber, {
      excludeExtraneousValues: true,
    });
  }
}
