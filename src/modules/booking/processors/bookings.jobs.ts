import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';

export const BOOKING_JOB_NAMES = {
  MARK_AS_COMPLETED: 'markBookingAsCompleted',
  CHECK_TIMEOUT: 'checkBookingTimeout',
};

export type MarkAsCompletedJobPayload = {
  bookingId: UUID;
  barberId: UUID;
};

export type CheckTimeoutJobPayload = {
  bookingId: UUID;
  status: BookingStatusEnum;
};
