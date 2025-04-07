import { IsDateString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AttachTimeSlotRequest {
  @ApiProperty({
    description: 'Start time in HH:mm format',
    type: 'string',
    example: '10:30',
    pattern: '^[0-9]{2}:[0-9]{2}$',
  })
  @IsNotEmpty()
  @Matches(/^[0-9]{2}:[0-9]{2}$/, {
    message: 'startTime must be in HH:mm format',
  })
  startTime: string;

  @ApiProperty({
    description: 'End time in HH:mm format',
    type: 'string',
    example: '11:30',
    pattern: '^[0-9]{2}:[0-9]{2}$',
  })
  @IsNotEmpty()
  @Matches(/^[0-9]{2}:[0-9]{2}$/, {
    message: 'startTime must be in HH:mm format',
  })
  endTime: string;

  @ApiProperty({
    description: 'Date of the booking in ISO 8601 format',
    type: 'string',
    format: 'date',
    example: '2023-12-01',
  })
  @IsDateString()
  @IsNotEmpty()
  date: Date;
}
