import * as bcrypt from 'bcrypt';
import { QUEUES } from '@common/constants';
import { LoggerService } from '@common/logger.service';
import { UUID } from '@common/types/uuid.type';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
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
import {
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
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { UserEntity } from '@modules/user/entities/user.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { UserDto } from '@modules/user/dto/user.dto';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { SettingsService } from '@modules/settings/services/settings.service';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { UpdateBarberRequest } from '../requests/update-barber.request';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';
import { WorkingHourExclusionMapper } from '@modules/working-hours/mappers/working-hour-exclusion.mapper';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';
import { UpdateBarberWorkingHoursRequest } from '@modules/barber/requests/update-barber-working-hours.request';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberVacationRequest } from '@modules/barber/requests/barber-vacation.request';
import { UpdateBarberSpecializationRequest, SpecializationOperation } from '@modules/barber/requests/update-barber-specialization.request';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { BarberUpdateMapper } from '@modules/barber/mappers/barber-update.mapper';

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
    @InjectRepository(BarberSpecializationEntity)
    private readonly barberSpecializationRepository: Repository<BarberSpecializationEntity>,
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
    private readonly exclusionRepository: WorkingHourExclusionRepository,
    private readonly workingHourService: WorkingHoursService,
  ) {}

  async getSchedule(
    barberId: UUID,
    getBarberScheduleRequest: GetBarberScheduleRequest,
  ) {
    const timeslots = await this.getTimeSlots(barberId);

    if (timeslots.length === 0) {
      throw new BadRequestException('No available timeslots for this barber');
    }
    const services = await this.serviceRepository.findBy({
      id: In(getBarberScheduleRequest.services),
    });

    if (services.length === 0) {
      throw new BadRequestException('No services found for the given IDs');
    }

    if (services.length !== getBarberScheduleRequest.services.length) {
      throw new BadRequestException('Some services not found');
    }

    return await this.groupTimeSlotsByDuration(timeslots, services);
  }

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

  async create(createBarberRequest: CreateBarberRequest): Promise<BarberEntity> {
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
      await this.timeslotService.generateTimeSlots(createdBarber);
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
    return await this.barberRepository.manager.transaction(async (em) => {
      const barber = await this.findBarberWithRelations(em, barberId);
      
      const { userUpdates, barberUpdates } = await this.prepareUpdates(
        em,
        updateBarberRequest
      );

      await this.performUpdates(em, barber, userUpdates, barberUpdates);

      return this.getUpdatedBarber(em, barberId);
    });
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
    
    const barberUpdates = BarberUpdateMapper.mapToBarberUpdates(request, branch);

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
    barberUpdates: Partial<BarberEntity>
  ) {
    const updatePromises = [];

    if (Object.keys(userUpdates).length > 0) {
      updatePromises.push(
        em.update(UserEntity, { id: barber.user.id }, userUpdates)
      );
    }

    if (Object.keys(barberUpdates).length > 0) {
      updatePromises.push(
        em.update(BarberEntity, { id: barber.id }, barberUpdates)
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

    // Step 4: Perform attach or detach operation
    switch (operation) {
      case 'attach': {
        const existingIds = new Set(barber.workingHours.map((s) => s.id));
        const newWorkingHours = workingHours.filter(
          (s) => !existingIds.has(s.id),
        );

        if (newWorkingHours.length === 0) {
          return; // No-op: All working hours already attached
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

    // Step 5: Save updated barber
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
    const { operation, yearsOfExperience, priceOverride, serviceId } = updateBarberSpecializationRequest;

    return await this.barberRepository.manager.transaction(
      async (entityManager: EntityManager) => {
        // Verify barber exists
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

        // Verify service exists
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
          // Check if specialization already exists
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

          // Create new specialization
          const newSpecialization = BarberSpecializationMapper.toEntity({
            yearsOfExperience,
            priceOverride,
            service: plainToInstance(ServiceDto, serviceEntity),
          } as BarberSpecializationDto);

          // Set barber reference
          (newSpecialization as BarberSpecializationEntity).barber = barber;

          await entityManager.save(
            BarberSpecializationEntity,
            newSpecialization,
          );

          return {
            message: 'Successfully added specialization to barber',
          };
        } else if (operation === SpecializationOperation.DELETE) {
          // Find existing specialization to remove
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
        .andWhere('ts.deletedAt IS NULL')

        // 🔽 Add subquery to fetch exclusions only for this barber
        .leftJoin(
          WorkingHourExclusionEntity,
          'exclusions',
          'exclusions.entityId = :barberId AND exclusions.entityType = :entityType',
          {
            barberId,
            entityType: 'BarberEntity',
          },
        )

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
}
