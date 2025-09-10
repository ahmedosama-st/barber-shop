import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { EntityManager } from 'typeorm';
import { QUEUES } from '@common/constants';
import { UUID } from '@common/types/uuid.type';
import { SettingsService } from '@modules/settings/services/settings.service';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { BARBER_JOB_NAMES, DeductPointsJobPayload } from './barber.jobs'; // Adjust path as needed

@Processor(QUEUES.barbers)
export class BarberPointsProcessor extends WorkerHost {
  constructor(
    private readonly entityManager: EntityManager,
    private readonly settingsService: SettingsService,
  ) {
    super();
  }

  async process(job: Job<DeductPointsJobPayload>): Promise<any> {
    if (job.name === BARBER_JOB_NAMES.DEDUCT_POINTS) {
      return this.deductPoints(job.data.barberId, job.data.bookingIds);
    }

    throw new Error(`Unknown job name: ${job.name} in BarberPointsProcessor`);
  }

  private async deductPoints(
    barberId: UUID,
    bookingIds: UUID[],
  ): Promise<void> {
    await this.entityManager.transaction(async (manager) => {
      const barber = await manager.findOne(BarberEntity, {
        where: { id: barberId },
        relations: ['user'],
        select: { user: { id: true } },
      });

      if (!barber || !barber.user) {
        throw new Error(
          `Barber with ID ${barberId} or associated user not found.`,
        );
      }

      const userId = barber.user.id;
      const pointsToDeductPerBooking =
        await this.settingsService.getSettingsByKey(
          'bookingCancellationPointsDeduction',
        );

      const totalPointsToDeduct = bookingIds.length * pointsToDeductPerBooking;

      await manager.decrement(
        PointsEntity,
        { user: { id: userId } },
        'points',
        totalPointsToDeduct,
      );

      const transactionEntities = bookingIds.map((bookingId) =>
        manager.create(PointsTransactionsEntity, {
          description: 'Points deducted due to cancelling booking',
          pointsChange: -pointsToDeductPerBooking,
          type: PointsTransactionEnum.Deducted,
          user: { id: userId },
          booking: { id: bookingId },
        }),
      );

      await manager.save(transactionEntities);
    });
  }
}
