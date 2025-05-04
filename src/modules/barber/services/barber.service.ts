import * as bcrypt from 'bcrypt';
import { QUEUES } from '@common/constants';
import { LoggerService } from '@common/logger.service';
import { UUID } from '@common/types/uuid.type';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BarberVacationRequest } from '@modules/barber/requests/barber-vacation.request';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { BookingService } from '@modules/booking/services/booking.service';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import {
  chain,
  concat,
  every,
  flatMap,
  get,
  isEmpty,
  map,
  pick,
  slice,
  uniq,
  uniqBy,
} from 'lodash';
import { EntityManager, FindOneOptions, In, Repository } from 'typeorm';
import { CreateBarberRequest } from '@modules/barber/requests/create-barber.request';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { CreateSpecialityRequest } from '@modules/barber/requests/create-speciality.request';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { RolesEnum } from '@common/enums/roles.enum';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { SettingsService } from '@modules/settings/services/settings.service';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { UpdateBarberRequest } from '../requests/update-barber.request';

dayjs.extend(isBetween);

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(BarberEntity)
    private barberRepository: Repository<BarberEntity>,
    @InjectRepository(TimeSlotEntity)
    private timeSlotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(ServiceEntity)
    private serviceRepository: Repository<ServiceEntity>,
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    private readonly workingHoursService: WorkingHoursService,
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
    private readonly timeslotService: TimeSlotService,
  ) {}

  async getSchedule(
    barberId: UUID,
    getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    const timeslots = await this.getTimeSlots(barberId);
    const services = await this.serviceRepository.findBy({
      id: In(getBarberScheduleRequest.services),
    });

    return await this.groupTimeSlotsByDuration(timeslots, services);
  }

  async findById(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
      relations: [
        'user',
        'branch',
        'specializations',
        'workingHours',
        'workingHoursExclusions',
      ],
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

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

  async updateShift(barberId: UUID, updateBarberRequest: UpdateBarberRequest) {
    this.logger.log(`Updating shift for barber ${barberId}`);

    await this.barberRepository.manager.transaction(
      async (transactionalEntityManager) => {
        // Retrieve barber along with existing working hours
        const barber = await transactionalEntityManager.findOne(BarberEntity, {
          where: { id: barberId },
          relations: ['workingHours'],
        });

        if (!barber) {
          throw new NotFoundException(`Barber with id ${barberId} not found.`);
        }

        // Get the existing working hours
        const existingWorkingHours = plainToInstance(
          WorkingHourDto,
          barber.workingHours,
          { excludeExtraneousValues: true },
        );
        const requestedWorkingHours = plainToInstance(
          WorkingHourDto,
          updateBarberRequest.workingHours,
          { excludeExtraneousValues: true },
        );

        // Check if the requested working hours are the same as the existing ones
        const isSameShift =
          existingWorkingHours.length === requestedWorkingHours.length &&
          existingWorkingHours.every((existingHour) =>
            requestedWorkingHours.some(
              (requestedHour) =>
                requestedHour.day == existingHour.day &&
                requestedHour.startTime == existingHour.startTime &&
                requestedHour.endTime == existingHour.endTime,
            ),
          );

        if (isSameShift) {
          this.logger.log(
            `No changes detected in working hours for barber ${barberId}, skipping update.`,
          );
          return; // Exit early if shifts are the same
        }

        // If there's a difference, process the update
        // Identify working hours to remove (exist in DB but not in the request)
        const workingHoursToRemove = existingWorkingHours.filter(
          (existingHour) =>
            !requestedWorkingHours.some(
              (requestedHour) =>
                requestedHour.day === existingHour.day &&
                requestedHour.startTime === existingHour.startTime &&
                requestedHour.endTime === existingHour.endTime,
            ),
        );

        // Identify working hours to add (exist in the request but not in DB)
        const workingHoursToAdd = requestedWorkingHours.filter(
          (requestedHour) =>
            !existingWorkingHours.some(
              (existingHour) =>
                requestedHour.day === existingHour.day &&
                requestedHour.startTime === existingHour.startTime &&
                requestedHour.endTime === existingHour.endTime,
            ),
        );

        // Remove outdated working hours
        if (workingHoursToRemove.length > 0) {
          const idsToRemove = workingHoursToRemove.map(
            (hourToRemove: WorkingHourDto) => hourToRemove.id, // Ensure IDs are available
          );
          await transactionalEntityManager
            .createQueryBuilder()
            .relation(BarberEntity, 'workingHours')
            .of(barberId)
            .remove(idsToRemove);
        }

        // Add new working hours
        if (workingHoursToAdd.length > 0) {
          const persistedWorkingHours = [];
          for (const workingHour of workingHoursToAdd) {
            const persistedWorkingHour =
              await this.workingHoursService.findOrCreate(workingHour);
            persistedWorkingHours.push(persistedWorkingHour);
          }

          await transactionalEntityManager
            .createQueryBuilder()
            .relation(BarberEntity, 'workingHours')
            .of(barberId)
            .add(persistedWorkingHours);
        }

        this.logger.log(
          `Shift update completed for barber ${barberId}. Added: ${workingHoursToAdd.length}, Removed: ${workingHoursToRemove.length}`,
        );
      },
    );
  }

  async applyForVacation(
    barberId: UUID,
    { from, to }: BarberVacationRequest,
  ): Promise<{ message: string }> {
    return await this.barberRepository.manager.transaction(
      async (entityManager: EntityManager) => {
        const exclusion = await entityManager
          .getRepository(BarberWorkingHoursExclusionEntity)
          .findOne({
            where: {
              barber: { id: barberId },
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
        // First, get the threshold value once
        const penaltyThreshold = await this.settingsService.getSettingsByKey(
          'bookingDaysPenaltyThreshold',
        );

        // Then use Promise.all with map to handle async operations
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

        await entityManager.save(BarberWorkingHoursExclusionEntity, {
          barber: { id: barberId },
          from,
          to,
        });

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

  async create(createBarberRequest: CreateBarberRequest) {
    await this.barberRepository.manager.transaction(async (manager) => {
      // Use the transactional manager within this callback function
      const branch = await manager.findOne(this.branchRepository.target, {
        where: { id: createBarberRequest.branchId },
      });

      if (!branch) {
        throw new NotFoundException('Branch not found');
      }

      const services = await manager.find(this.serviceRepository.target, {
        where: {
          id: In(
            chain(createBarberRequest.specialties)
              .flatMap((s) => s.serviceId)
              .value(),
          ),
        },
      });

      if (services.length !== createBarberRequest.specialties.length) {
        throw new NotFoundException('Some services were not found');
      }

      if (
        await manager.exists(UserEntity, {
          where: [
            { email: createBarberRequest.email },
            { phoneNumber: createBarberRequest.phoneNumber },
          ],
        })
      ) {
        throw new BadRequestException('User already exists');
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

      const barberEntity = BarberMapper.toEntity({
        yearsOfExperience: createBarberRequest.yearsOfExperience,
        rating: 0,
        name: createBarberRequest.name,
        available: true,
        user,
        branch: plainToInstance(BranchDto, branch),
      });

      if (createBarberRequest.role !== RolesEnum.Owner) {
        barberEntity.specializations = plainToInstance(
          BarberSpecializationDto,
          createBarberRequest.specialties.map(
            (
              specialty: CreateSpecialityRequest,
            ): Partial<BarberSpecializationDto> => ({
              yearsOfExperience: specialty.yearsOfExperience,
              service: services.find((s) => s.id === specialty.serviceId),
              priceOverride: specialty.priceOverride,
            }),
          ),
        ).map(
          BarberSpecializationMapper.toEntity,
        ) as BarberSpecializationEntity[];

        const validatedWorkingHours = [];
        for (const workingHour of createBarberRequest.workingHours) {
          const persistedWorkingHour =
            await this.workingHoursService.findOrCreate(workingHour);
          validatedWorkingHours.push(persistedWorkingHour);
        }
        barberEntity.workingHours = validatedWorkingHours;
      }

      // Save barberEntity using EntityManager to stay within the transaction
      const barber = await manager.save(BarberEntity, barberEntity);

      await this.timeslotService.generateTimeSlots(barber);
    });
  }

  async findAll() {
    return plainToInstance(
      BarberDto,
      await this.barberRepository.find({
        relations: ['workingHours', 'specializations', 'branch', 'user'],
      }),
    );
  }

  async delete(barberId: UUID): Promise<void> {
    await this.barberRepository.manager.transaction(
      async (transactionManager) => {
        const barber = await transactionManager.findOne(BarberEntity, {
          where: { id: barberId },
          relations: [
            'user',
            'specializations',
            'workingHours',
            'workingHoursExclusions',
          ],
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
          await transactionManager.remove(barber.workingHoursExclusions);
        }

        if (barber.user) {
          await transactionManager.remove(barber.user);
        }

        await transactionManager.remove(barber);
      },
    );
  }

  async update(barberId: UUID, updateBarberRequest: UpdateBarberRequest) {
    if (
      updateBarberRequest.workingHours &&
      updateBarberRequest.workingHours.length
    ) {
      await this.updateShift(barberId, updateBarberRequest);
    }

    if (updateBarberRequest.name) {
      await this.barberRepository.manager.transaction(async (em) => {
        const barber = await em.findOne(BarberEntity, {
          where: { id: barberId },
          relations: ['user'],
        });
        return em.update(
          UserEntity,
          { id: barber.user.id },
          {
            username: updateBarberRequest.name,
          },
        );
      });
    }

    if (
      updateBarberRequest.specialties &&
      updateBarberRequest.specialties.length
    ) {
      await this.updateSpecialties(barberId, updateBarberRequest);
    }
  }

  private async groupTimeSlotsByDuration(
    timeslots: TimeSlotEntity[],
    services: ServiceDto[],
  ): Promise<any> {
    if (timeslots.length === 0 || services.length === 0) {
      throw new BadRequestException('No available timeslots or services');
    }

    const groupedSlots = new Map();

    const totalDuration = services.reduce(
      (sum, service) => sum + service.averageDuration,
      0,
    );
    const SLOT_DURATION =
      await this.settingsService.getSettingsByKey('slotDuration');

    let slotsNeeded: number;
    const remainder = totalDuration % SLOT_DURATION;

    if (totalDuration <= 60 || remainder <= 15) {
      slotsNeeded = Math.round(totalDuration / SLOT_DURATION);
    } else {
      slotsNeeded = Math.ceil(totalDuration / SLOT_DURATION);
    }

    if (!slotsNeeded) {
      throw new BadRequestException(
        'Something went wrong, Please double check selected services',
      );
    }

    for (let i = 0; i <= timeslots.length - slotsNeeded; i += slotsNeeded) {
      const chunk = slice(timeslots, i, i + slotsNeeded);

      const allSlotsAvailable = every(
        chunk,
        (slot) => slot.status === SlotAvailabilityEnum.Available,
      );

      if (allSlotsAvailable) {
        const processedChunk = map(chunk, (slot) =>
          pick(slot, ['startTime', 'endTime', 'date']),
        );

        const firstSlot = processedChunk[0];
        const date = firstSlot.date.toString();
        const lastSlot = processedChunk[processedChunk.length - 1];

        groupedSlots[date] = uniqBy(
          concat(isEmpty(groupedSlots[date]) ? [] : groupedSlots[date], [
            {
              startTime: dayjs(firstSlot.startTime, 'HH:mm:ss').format('HH:mm'),
              endTime: dayjs(lastSlot.endTime, 'HH:mm:ss').format('HH:mm'),
            },
          ]),
          (slot) => `${slot.startTime}-${slot.endTime}`,
        );
      }
    }

    return groupedSlots;
  }

  private async getTimeSlots(barberId: UUID) {
    const now = dayjs();
    const currentDate = now.format('YYYY-MM-DD');
    const currentTime = now.format('HH:mm:ss');

    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return (
      this.timeSlotRepository
        .createQueryBuilder('ts')
        .leftJoin('ts.barber', 'barber')
        .leftJoin('barber.workingHoursExclusions', 'exclusions')
        // Filter by barber
        .where('ts.barber_id = :barberId', { barberId })
        // Only future or current-day slots starting after now
        .andWhere(
          '(ts.date > :currentDate OR (ts.date = :currentDate AND ts.startTime > :currentTime))',
          { currentDate, currentTime },
        )
        // Slot must be available
        .andWhere('ts.status = :status', {
          status: SlotAvailabilityEnum.Available,
        })
        // Exclude any slot that intersects with an exclusion
        .andWhere(
          '(exclusions.id IS NULL OR NOT ' +
            '(' +
            // Date range overlap
            '((ts.date BETWEEN exclusions.from AND exclusions.to) OR ' +
            '(exclusions.from BETWEEN ts.date AND ts.date)) AND ' +
            // Time range overlap
            '((exclusions.startTime IS NULL AND exclusions.endTime IS NULL) OR ' +
            '((ts.startTime < exclusions.endTime) AND (ts.endTime > exclusions.startTime))' +
            ')' +
            ')' +
            ')',
          {},
        )
        // Sort by date and time
        .orderBy('ts.date', 'ASC')
        .addOrderBy('ts.startTime', 'ASC')
        .getMany()
    );
  }

  private async updateSpecialties(
    barberId: UUID,
    updateBarberRequest: UpdateBarberRequest,
  ) {
    await this.barberRepository.manager.transaction(
      async (transactionalEntityManager: EntityManager) => {
        // Find the barber
        const barber = await transactionalEntityManager.findOne(BarberEntity, {
          where: { id: barberId },
          relations: ['specializations'],
        });

        if (!barber) {
          throw new NotFoundException('Barber not found');
        }

        // Get existing specialties
        const existingSpecialties = barber.specializations || [];

        // Get requested specialties from the request
        const requestedSpecialties = updateBarberRequest.specialties || [];

        // Find specialties to remove (ones that exist but are not in the request)
        const specialtiesToRemove = existingSpecialties.filter(
          (existing) =>
            !requestedSpecialties.some(
              (requested) => requested.serviceId === existing.service.id,
            ),
        );

        // Remove specialties that are no longer needed
        if (specialtiesToRemove.length > 0) {
          await transactionalEntityManager.remove(specialtiesToRemove);
        }

        // Update existing specialties or create new ones
        return await Promise.all(
          requestedSpecialties.map(async (specialty) => {
            const existingSpecialty = existingSpecialties.find(
              (existing) => existing.service.id === specialty.serviceId,
            );

            if (existingSpecialty) {
              // Update only years of experience and price override
              existingSpecialty.yearsOfExperience = specialty.yearsOfExperience;
              existingSpecialty.priceOverride = specialty.priceOverride;
              return transactionalEntityManager.save(
                BarberSpecializationEntity,
                existingSpecialty,
              );
            } else {
              // Create new specialty
              const newSpecialty = new BarberSpecializationEntity();
              newSpecialty.barber = barber;
              newSpecialty.service =
                await transactionalEntityManager.findOneOrFail(ServiceEntity, {
                  where: { id: specialty.serviceId },
                });
              newSpecialty.yearsOfExperience = specialty.yearsOfExperience;
              newSpecialty.priceOverride = specialty.priceOverride;
              return transactionalEntityManager.save(
                BarberSpecializationEntity,
                newSpecialty,
              );
            }
          }),
        );
      },
    );
  }
}
