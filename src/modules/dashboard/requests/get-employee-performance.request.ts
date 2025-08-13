import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetEmployeePerformanceRequest {
  @ApiPropertyOptional({
    description: 'Time range for employee performance data',
    example: 'monthly',
    default: 'monthly',
  })
  @IsOptional()
  @IsString()
  range?: string = 'monthly';
}
