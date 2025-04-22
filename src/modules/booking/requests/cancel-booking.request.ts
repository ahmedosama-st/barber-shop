import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CancelBookingRequest {
  @IsString()
  @ApiProperty({
    description: 'The reason for cancellation',
    type: String,
  })
  @IsNotEmpty()
  reason: string;
}
