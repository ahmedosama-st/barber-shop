import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';
import dayjs from 'dayjs';

export class WorkingHourDto {
  @ApiProperty({
    description: 'Identifier for the working hour',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Expose()
  id: UUID;

  @ApiProperty({ description: 'Day of the week', example: 'Monday' })
  @Expose()
  day: string;

  @ApiProperty({
    description: 'Start time of the working hours',
    example: '09:00',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'))
  startTime: string;

  @ApiProperty({
    description: 'End time of the working hours',
    example: '17:00',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value, ['HH:mm:ss', 'HH:mm']).format('HH:mm'))
  endTime: string;

  @ApiProperty({
    description: 'Starting date of working shift',
    type: Date,
    example: '2025-01-01',
  })
  @Exclude()
  from: Date;

  @ApiProperty({
    description: 'Ending date of working shift',
    type: Date,
    example: '2025-01-15',
  })
  @Exclude()
  to: Date;
}
