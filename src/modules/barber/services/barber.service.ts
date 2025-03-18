import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOneOptions, In, Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { GetBarberScheduleRequest } from '@modules/barber/requests/get-barber-schedule.request';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { SLOT_DURATION } from '@common/constants';
import { concat, every, isEmpty, map, pick, slice, uniqBy } from 'lodash';
import * as moment from 'moment';
import { plainToInstance } from 'class-transformer';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { UpdateShiftRequest } from '@modules/barber/requests/update-shift.request';
import { LoggerService } from '@common/logger.service';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';

@Injectable()
export class BarberService {
  constructor(
    @InjectRepository(BarberEntity)
    private barberRepository: Repository<BarberEntity>,
    @InjectRepository(TimeSlotEntity)
    private timeSlotRepository: Repository<TimeSlotEntity>,
    @InjectRepository(ServiceEntity)
    private serviceRepository: Repository<ServiceEntity>,
    private readonly workingHoursService: WorkingHoursService,
    private readonly logger: LoggerService,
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
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return plainToInstance(BarberDto, barber);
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

  async updateShift(barberId: UUID, updateShiftRequest: UpdateShiftRequest) {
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
          updateShiftRequest.workingHours,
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

        console.log('=>(barber.service.ts:152) isSameShift', isSameShift);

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

  updateStatus(barberId: UUID) {
    return Promise.resolve(undefined);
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
              startTime: moment
                .utc(firstSlot.startTime, 'HH:mm:ss')
                .format('HH:mm'),
              endTime: moment.utc(lastSlot.endTime, 'HH:mm:ss').format('HH:mm'),
            },
          ]),
          (slot) => `${slot.startTime}-${slot.endTime}`,
        );
      }
    }

    return groupedSlots;
  }

  private async getTimeSlots(barberId: UUID) {
    const barber = await this.barberRepository.findOne({
      where: { id: barberId },
    });

    if (!barber) {
      throw new NotFoundException('Barber not found');
    }

    return this.timeSlotRepository
      .createQueryBuilder('ts')
      .leftJoin('ts.barber', 'barber')
      .leftJoin(
        'barber.workingHoursExclusions',
        'exclusions',
        'ts.date BETWEEN exclusions.from AND exclusions.to AND (' +
          '(exclusions.startTime IS NULL AND exclusions.endTime IS NULL) OR ' +
          '(ts.startTime >= exclusions.startTime AND ts.endTime <= exclusions.endTime)' +
          ')',
      )
      .where('ts.barber_id = :barberId', { barberId })
      .andWhere(
        '(ts.date > :currentDate OR (ts.date = :currentDate AND ts.startTime > :currentTime))',
        {
          currentDate: moment().format('YYYY-MM-DD'),
          currentTime: moment().format('HH:mm:ss'),
        },
      )

      .andWhere('ts.status = :status', {
        status: SlotAvailabilityEnum.Available,
      })
      .andWhere('exclusions.id IS NULL')
      .orderBy('ts.date', 'ASC')
      .addOrderBy('ts.startTime', 'ASC')
      .getMany();
  }
}
