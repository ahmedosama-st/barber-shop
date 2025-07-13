import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { Between, EntityManager, In, Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { QUEUES } from '@common/constants';
import dayjs from 'dayjs';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { isDateString } from 'class-validator';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { isNumber } from 'lodash';
import { DaysEnum } from '@/modules/common/enums/days.enum';
import { SettingsService } from '@modules/settings/services/settings.service';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';

type SetAvailabilityJob = {
  barberId: UUID;
  from: Date;
  to: Date;
};

type DeductPointsJob = {
  barberId: UUID;
  bookingIds: UUID[];
};

function isSetAvailabilityJob(job: Job<any>): job is Job<SetAvailabilityJob> {
  return (
    typeof job.data?.barberId == 'string' &&
    isDateString(job.data?.from) &&
    isDateString(job.data?.to)
  );
}

function isDeductPointsJob(job: Job<any>): job is Job<DeductPointsJob> {
  return (
    typeof job.data?.barberId == 'string' && Array.isArray(job.data?.bookingIds)
  );
}

type CreateBarberTimeslots = {
  barbers: BarberEntity[];
  days: number;
  from: Date;
};

function isCreateBarberTimeslotsJob(
  job: Job<any>,
): job is Job<CreateBarberTimeslots> {
  return (
    Array.isArray(job.data.barbers) &&
    isNumber(job.data.days) &&
    isDateString(job.data.from)
  );
}

@Processor(QUEUES.barbers, { concurrency: 5 })
export class BarberProcessor extends WorkerHost {
  constructor(
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
    @InjectRepository(TimeSlotEntity)
    private readonly timeslotRepository: Repository<TimeSlotEntity>,
    private readonly settingsService: SettingsService,
    private readonly exclusionRepository: WorkingHourExclusionRepository,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    await this.barberRepository.manager.transaction(async (manager) => {
      if (isSetAvailabilityJob(job)) {
        if (job.name === 'setBarberToAvailable') {
          await this.updateBarberAvailability(manager, job.data.barberId, true);
        } else if (job.name === 'setBarberToUnAvailable') {
          await this.updateBarberAvailability(
            manager,
            job.data.barberId,
            false,
          );
          await this.deleteTimeSlotsForBarber(
            manager,
            job.data.barberId,
            job.data.from,
            job.data.to,
          );
        }
        return;
      }

      if (isDeductPointsJob(job)) {
        if (job.name === 'deductBarberPoints') {
          await this.deductPoints(
            manager,
            job.data.barberId,
            job.data.bookingIds,
          );
        }
        return;
      }

      if (isCreateBarberTimeslotsJob(job)) {
        console.log('=>(barber.processor.ts:108) job', job);
        if (job.name === 'createBarberTimeslots') {
          await this.createBarberTimeslots(
            job.data.barbers,
            job.data.days,
            job.data.from,
          );
        }
      }

      throw new Error(`Unknown job name or invalid job data: ${job.name}`);
    });
  }

  private async updateBarberAvailability(
    manager: EntityManager,
    barberId: UUID,
    available: boolean,
  ) {
    await manager.getRepository(BarberEntity).update(barberId, { available });
  }

  private async deleteTimeSlotsForBarber(
    manager: EntityManager,
    barberId: UUID,
    from: Date,
    to: Date,
  ) {
    const fromDate = dayjs(from).startOf('day').toDate();
    const toDate = dayjs(to).endOf('day').toDate();

    await manager.getRepository(TimeSlotEntity).update(
      {
        barber: { id: barberId },
        date: Between(fromDate, toDate),
      },
      {
        status: SlotAvailabilityEnum.Closed,
      },
    );
  }

  private async deductPoints(
    manager: EntityManager,
    barberId: UUID,
    bookingIds: UUID[],
  ) {
    const { userId } = await manager
      .getRepository(BarberEntity)
      .createQueryBuilder('barber')
      .leftJoin('barber.user', 'user')
      .where('barber.id = :barberId', { barberId })
      .select('user.id', 'userId')
      .getRawOne();

    const barberPoints = await manager.getRepository(PointsEntity).findOneBy({
      user: { id: userId },
    });

    await manager.getRepository(PointsEntity).update(
      { user: { id: userId } },
      {
        points:
          barberPoints.points -
          bookingIds.length *
            (await this.settingsService.getSettingsByKey(
              'bookingCancellationPointsDeduction',
            )),
      },
    );

    const entities = [];
    for (const bookingId of bookingIds) {
      entities.push({
        description: 'Points deducted due to cancelling booking',
        pointsChange: await this.settingsService.getSettingsByKey(
          'bookingCancellationPointsDeduction',
        ),
        type: PointsTransactionEnum.Deducted,
        user: { id: userId },
        booking: { id: bookingId },
      });
    }

    await manager.getRepository(PointsTransactionsEntity).save(entities);
  }

  private async createBarberTimeslots(
    barbers: BarberEntity[],
    days: number,
    from: Date,
  ) {
    const SLOT_DURATION =
      await this.settingsService.getSettingsByKey('slotDuration');
    const SLOT_TOLERANCE =
      await this.settingsService.getSettingsByKey('slotTolerance');
    const dayMapping = {
      0: DaysEnum.SUNDAY,
      1: DaysEnum.MONDAY,
      2: DaysEnum.TUESDAY,
      3: DaysEnum.WEDNESDAY,
      4: DaysEnum.THURSDAY,
      5: DaysEnum.FRIDAY,
      6: DaysEnum.SATURDAY,
    };

    for (const barber of barbers) {
      const workingHours = barber.workingHours;

      if (workingHours.length === 0) {
        throw new Error('No working hours found for the given barber');
      }
      barber.workingHoursExclusions = await this.exclusionRepository.find({
        where: {
          entityType: 'BarberEntity',
          entityId: barber.id,
        },
      });
      const futureDates = this.getNextNDays(days, from);
      const newTimeSlots: TimeSlotEntity[] = [];

      // Fetch all existing slots for the barber once
      const existingSlots = await this.timeslotRepository.find({
        where: {
          barber: { id: barber.id },
          date: In(futureDates.map((date) => date.toDate())),
        },
        relations: ['barber'],
      });

      const existingSlotsSet = new Set(
        existingSlots.map(
          (slot) =>
            `${slot.barber.id}-${dayjs(slot.date).format('YYYY-MM-DD')}-${slot.startTime}-${slot.endTime}`,
        ),
      );

      for (const date of futureDates) {
        const dayAvailable = workingHours.find(
          (wh) => wh.day === dayMapping[date.day()],
        );
        if (!dayAvailable) continue;

        const currentDate = dayjs();
        if (date.isSame(currentDate, 'day')) {
          const endOfDay = dayjs(
            `${date.format('YYYY-MM-DD')} ${dayAvailable.endTime}`,
            'YYYY-MM-DD HH:mm',
          );
          if (currentDate.isAfter(endOfDay)) continue;
        }

        let currentTime = dayjs(
          `${date.format('YYYY-MM-DD')} ${dayAvailable.startTime}`,
          'YYYY-MM-DD HH:mm',
        );
        const endTime = dayjs(
          `${date.format('YYYY-MM-DD')} ${dayAvailable.endTime}`,
          'YYYY-MM-DD HH:mm',
        );

        while (currentTime.isBefore(endTime)) {
          const startTimeStr = currentTime.format('HH:mm:ss');
          const endTimeStr = currentTime
            .clone()
            .add(SLOT_DURATION, 'minutes')
            .format('HH:mm:ss');
          const slotKey = `${barber.id}-${date.format('YYYY-MM-DD')}-${startTimeStr}-${endTimeStr}`;

          if (existingSlotsSet.has(slotKey)) {
            currentTime = currentTime.add(
              SLOT_DURATION + SLOT_TOLERANCE,
              'minutes',
            );
            continue;
          }

          const isOut = barber.workingHoursExclusions?.some(
            (whe) =>
              dayjs(whe.from).isSameOrBefore(currentTime) &&
              dayjs(whe.to).isSameOrAfter(currentTime),
          );

          if (isOut) {
            currentTime = currentTime.add(
              SLOT_DURATION + SLOT_TOLERANCE,
              'minutes',
            );
            continue;
          }

          newTimeSlots.push(
            this.timeslotRepository.create({
              barber,
              date: date.toDate(),
              startTime: startTimeStr,
              endTime: endTimeStr,
              status: SlotAvailabilityEnum.Available,
            }),
          );

          existingSlotsSet.add(slotKey);
          currentTime = currentTime.add(
            SLOT_DURATION + SLOT_TOLERANCE,
            'minutes',
          );
        }
      }

      // Save the new slots in chunks to avoid memory issues
      if (newTimeSlots.length) {
        await this.timeslotRepository.save(newTimeSlots, { chunk: 100 });
      }
    }
  }

  private getNextNDays(days: number, from?: Date) {
    const dates = [];
    const today = dayjs(from);
    for (let i = 0; i < days; i++) {
      dates.push(today.clone().add(i, 'days'));
    }
    return dates;
  }
}
