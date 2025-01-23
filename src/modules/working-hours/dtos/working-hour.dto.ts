import { UUID } from '@common/types/uuid.type';
import { ApiProperty } from '@nestjs/swagger';

export class WorkingHourDto {
  @ApiProperty({ description: 'Day of the week', example: 'Monday' })
  day: string;

  @ApiProperty({
    description: 'Start time of the working hours',
    example: '09:00',
  })
  startTime: string;

  @ApiProperty({
    description: 'End time of the working hours',
    example: '17:00',
  })
  endTime: string;

  @ApiProperty({
    description: 'Unique identifier for the working hour',
    format: 'uuid',
  })
  id: UUID;
}
