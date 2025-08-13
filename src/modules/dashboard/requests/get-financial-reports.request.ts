import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetFinancialReportsRequest {
  @ApiPropertyOptional({
    description: 'Time range for financial reports data',
    example: '30d',
    default: '30d',
  })
  @IsOptional()
  @IsString()
  range?: string = '30d';
}
