import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '@common/constants';
import { UUID } from '@common/types/uuid.type';
import { BookingService } from '@modules/booking/services/booking.service';

type markBookingAsCompletedJob = {
  bookingId: UUID;
  barberId: UUID;
};

function isMarkBookingAsCompletedJob(
  job: Job<any>,
): job is Job<markBookingAsCompletedJob> {
  return (
    typeof job.data?.bookingId == 'string' &&
    typeof job.data?.barberId == 'string'
  );
}

@Processor(QUEUES.bookings)
export class BookingProcessor extends WorkerHost {
  constructor(private readonly bookingService: BookingService) {
    super();
  }

  async process(job: Job): Promise<void> {
    if (isMarkBookingAsCompletedJob(job)) {
      const { bookingId, barberId } = job.data;

      await this.bookingService.markBookingAsCompleted(barberId, bookingId);

      console.log(
        `Booking with ID ${bookingId} marked as completed for barber ${barberId}`,
      );
    }
  }
}
