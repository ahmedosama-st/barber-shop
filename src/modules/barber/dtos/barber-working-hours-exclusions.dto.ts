import { UUID } from '@common/types/uuid.type';
import { Expose, Transform } from 'class-transformer';
import dayjs from 'dayjs';

export class BarberWorkingHoursExclusionsDto {
  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  from: Date;

  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  to: Date;

  @Expose()
  @Transform(({ value }) => dayjs(value).format('HH:mm'))
  startTime: string;

  @Expose()
  @Transform(({ value }) => dayjs(value).format('HH:mm'))
  endTime: string;

  @Expose()
  barberID: UUID;
}
