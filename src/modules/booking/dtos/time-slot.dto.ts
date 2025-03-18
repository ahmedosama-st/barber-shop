import { UUID } from '@common/types/uuid.type';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { Expose, Transform, Type } from 'class-transformer';
import moment from 'moment';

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
  @Transform(({ value }) => moment(value).format('HH:mm'))
  startTime: string;

  @Expose()
  @Transform(({ value }) => moment(value).format('HH:mm'))
  endTime: string;

  @Expose()
  status: SlotAvailabilityEnum;
}
