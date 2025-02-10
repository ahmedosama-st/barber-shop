import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@common/enums/slot-availability.enum';

export class TimeSlotDto {
  barberId: UUID;

  date: Date;

  startTime: string;

  status: SlotAvailabilityEnum;

  endTime: string;
  id: UUID;
}
