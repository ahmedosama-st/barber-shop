import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { Expose, Transform, Type } from 'class-transformer';
import dayjs from 'dayjs';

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
  @Transform(({ value }) => dayjs(`1970-01-01 ${value}`).format('HH:mm'))
  startTime: string;

  @Expose()
  @Transform(({ value }) => dayjs(`1970-01-01 ${value}`).format('HH:mm'))
  endTime: string;

  @Expose()
  status: SlotAvailabilityEnum;
}
