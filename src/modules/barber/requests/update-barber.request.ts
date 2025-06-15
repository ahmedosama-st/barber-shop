import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBarberRequest {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    example: 'John Doe',
    type: String,
    description: 'Name of the barber',
  })
  name?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    example: true,
    type: Boolean,
    description: 'Availability status of the barber',
  })
  available?: boolean;
}
