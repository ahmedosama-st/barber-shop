import { UUID } from '@common/types/uuid.type';
import { Expose, Transform } from 'class-transformer';
import moment from 'moment/moment';

export class BarberWorkingHoursExclusionsDto {
  @Expose()
  @Transform(({ value }) => moment(value).format('YYYY-MM-DD'))
  from: Date;

  @Expose()
  @Transform(({ value }) => moment(value).format('YYYY-MM-DD'))
  to: Date;

  @Expose()
  @Transform(({ value }) => moment(value).format('HH:mm'))
  startTime: string;

  @Expose()
  @Transform(({ value }) => moment(value).format('HH:mm'))
  endTime: string;

  @Expose()
  barberID: UUID;
}
