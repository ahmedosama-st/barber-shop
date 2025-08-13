import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetCustomerSatisfactionRequest {
  @ApiPropertyOptional({
    description: 'Time range for customer satisfaction data',
    example: 'monthly',
    default: 'monthly',
  })
  @IsOptional()
  @IsString()
  range?: string = 'monthly';
}
