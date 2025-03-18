import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import * as moment from 'moment';

export class WorkingHourDto {
  @ApiProperty({ description: 'Day of the week', example: 'Monday' })
  @Expose()
  day: string;

  @ApiProperty({
    description: 'Start time of the working hours',
    example: '09:00',
  })
  @Expose()
  @Transform(({ value }) =>
    moment(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'),
  )
  startTime: string;

  @ApiProperty({
    description: 'End time of the working hours',
    example: '17:00',
  })
  @Expose()
  @Transform(({ value }) =>
    moment(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'),
  )
  endTime: string;

  @ApiProperty({
    description: 'Unique identifier for the working hour',
    format: 'uuid',
  })
  @Expose({ groups: ['internal'] })
  id: UUID;

  @ApiProperty({
    description: 'Starting date of working shift',
    format: 'Date',
  })
  @Exclude()
  from: Date;

  @ApiProperty({
    description: 'Ending date of working shift',
    format: 'Date',
  })
  @Exclude()
  to: Date;
}
