import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { Between, EntityManager, Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import {
  BOOKING_CANCELLATION_POINTS_DEDUCTION_RATIO,
  QUEUES,
} from '@common/constants';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import dayjs from 'dayjs';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { isDateString } from 'class-validator';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';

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

@Processor(QUEUES.barbers)
export class BarberProcessor extends WorkerHost {
  constructor(
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
  ) {
    super();
  }

  async process(job: Job<any>): Promise<any> {
    await this.barberRepository.manager.transaction(async (manager) => {
      if (isSetAvailabilityJob(job)) {
        await this.saveWorkingHoursExclusions(manager, job);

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

      throw new Error(`Unknown job name or invalid job data: ${job.name}`);
    });
  }

  private async saveWorkingHoursExclusions(
    manager: EntityManager,
    job: Job<{ barberId: UUID; from: Date; to: Date }>,
  ) {
    await manager.getRepository(BarberWorkingHoursExclusionEntity).save({
      startTime: '00:00:00',
      endTime: '23:59:59',
      from: job.data.from,
      to: job.data.to,
      barber: { id: job.data.barberId },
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
          bookingIds.length * BOOKING_CANCELLATION_POINTS_DEDUCTION_RATIO,
      },
    );

    const entities = [];
    for (const bookingId of bookingIds) {
      entities.push({
        description: 'Points deducted due to cancelling booking',
        pointsChange: BOOKING_CANCELLATION_POINTS_DEDUCTION_RATIO,
        type: PointsTransactionEnum.Deducted,
        user: { id: userId },
        booking: { id: bookingId },
      });
    }

    await manager.getRepository(PointsTransactionsEntity).save(entities);
  }
}
