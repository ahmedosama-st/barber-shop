import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '@common/constants';
import { BookingService } from '@modules/booking/services/booking.service';
import {
  BOOKING_JOB_NAMES,
  CheckTimeoutJobPayload,
  MarkAsCompletedJobPayload,
} from './bookings.jobs';

@Processor(QUEUES.bookings)
export class BookingProcessor extends WorkerHost {
  constructor(private readonly bookingService: BookingService) {
    super();
  }

  /**
   * The process method routes jobs to the correct logic based on the job name.
   */
  async process(job: Job): Promise<void> {
    switch (job.name) {
      case BOOKING_JOB_NAMES.MARK_AS_COMPLETED: {
        const { bookingId, barberId } = job.data as MarkAsCompletedJobPayload;
        await this.bookingService.markBookingAsCompleted(barberId, bookingId);
        break;
      }

      case BOOKING_JOB_NAMES.CHECK_TIMEOUT: {
        const { bookingId, status } = job.data as CheckTimeoutJobPayload;
        await this.bookingService.checkBookingTimeout(bookingId, status);
        break;
      }

      default:
        throw new Error(`Unknown job name: ${job.name}`);
    }
  }
}
