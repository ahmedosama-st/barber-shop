import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { Repository } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { QUEUES } from '@common/constants';
import { BARBER_JOB_NAMES, SetAvailabilityJobPayload } from './barber.jobs'; // Adjust path as needed

@Processor(QUEUES.barbers)
export class BarberAvailabilityProcessor extends WorkerHost {
  constructor(
    @InjectRepository(BarberEntity)
    private readonly barberRepository: Repository<BarberEntity>,
  ) {
    super();
  }

  // This single process method routes jobs based on their name.
  async process(job: Job<SetAvailabilityJobPayload>): Promise<any> {
    switch (job.name) {
      case BARBER_JOB_NAMES.SET_AVAILABLE:
        return this.updateBarberAvailability(job.data.barberId, true);

      case BARBER_JOB_NAMES.SET_UNAVAILABLE:
        return this.updateBarberAvailability(job.data.barberId, false);

      default:
        // This processor does not handle other job types.
        // BullMQ will move to the next processor or fail the job if no processor handles it.
        // It's good practice to throw an error for clarity during debugging.
        throw new Error(
          `Unknown job name: ${job.name} in BarberAvailabilityProcessor`,
        );
    }
  }

  /**
   * Private helper to update availability within a transaction.
   */
  private async updateBarberAvailability(
    barberId: UUID,
    available: boolean,
  ): Promise<void> {
    await this.barberRepository.manager.transaction(
      async (transactionalManager) => {
        await transactionalManager
          .getRepository(BarberEntity)
          .update(barberId, { available });
      },
    );
  }
}
