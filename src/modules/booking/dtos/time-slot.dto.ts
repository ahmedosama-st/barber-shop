import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { Expose, Transform, Type } from 'class-transformer';

export class TimeSlotDto {
  @Expose()
  id: UUID;

  @Expose()
  @Transform(({ obj }) => obj.barber?.id, { toClassOnly: true })
  barberId: UUID;

  @Expose()
  @Type(() => Date)
  date: Date;

  @Expose()
  startTime: string;

  @Expose()
  endTime: string;

  @Expose()
  status: SlotAvailabilityEnum;
}
