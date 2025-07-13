import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEUES } from '@common/constants';
import { UUID } from '@common/types/uuid.type';
import { BookingService } from '@modules/booking/services/booking.service';
import { BookingEntity } from '@modules/booking/entities/booking.entity';

type markBookingAsCompletedJob = {
  bookingId: UUID;
  barberId: UUID;
};

type checkBookingTimeoutJob = {
  bookingEntity: BookingEntity;
};

function isMarkBookingAsCompletedJob(
  job: Job<any>,
): job is Job<markBookingAsCompletedJob> {
  return (
    typeof job.data?.bookingId == 'string' &&
    typeof job.data?.barberId == 'string'
  );
}

function isCheckBookingTimeout(
  job: Job<any>,
): job is Job<checkBookingTimeoutJob> {
  return (
    typeof job.data?.bookingEntity == 'object' &&
    job.data?.bookingEntity instanceof BookingEntity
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
    }

    if (isCheckBookingTimeout(job)) {
      const { bookingEntity } = job.data;

      await this.bookingService.checkBookingTimeout(bookingEntity);
    }
  }
}
