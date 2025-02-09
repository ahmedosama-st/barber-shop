import { ServiceDto } from '@modules/service/dtos/service.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';

export class BookingDto {
  userId: UUID;

  barberId: UUID;

  branchId: UUID;

  shopId: UUID;

  totalAmount: number;

  totalDuration: number;

  paymentDate: Date;

  specialRequests: string | null;

  cancellationReason: string | null;

  status: BookingStatusEnum;

  isConfirmed: boolean;

  timeslots: Pick<TimeSlotDto, 'startTime' | 'endTime'>[];

  services: Pick<ServiceDto, 'name' | 'price' | 'averageDuration'>[];
}
