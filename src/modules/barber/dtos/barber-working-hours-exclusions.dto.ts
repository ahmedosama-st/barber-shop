import { ApiProperty } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';
import { Expose, Transform } from 'class-transformer';
import dayjs from 'dayjs';

export class BarberWorkingHoursExclusionsDto {
  @ApiProperty({
    description: 'The start date for the working hours exclusion',
    type: String,
    format: 'date',
    example: '2023-12-01',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  from: Date;

  @ApiProperty({
    description: 'The end date for the working hours exclusion',
    type: String,
    format: 'date',
    example: '2023-12-10',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  to: Date;

  @ApiProperty({
    description: 'The start time for the working hours exclusion',
    type: String,
    format: 'time',
    example: '09:00',
  })
  @Expose()
  @Transform(({ value }) =>
    dayjs(value).isValid() ? dayjs(value).format('HH:mm') : null,
  )
  startTime: string;

  @ApiProperty({
    description: 'The end time for the working hours exclusion',
    type: String,
    format: 'time',
    example: '17:00',
  })
  @Expose()
  @Transform(({ value }) =>
    dayjs(value).isValid() ? dayjs(value).format('HH:mm') : null,
  )
  endTime: string;

  @Expose()
  barberID: UUID;
}
