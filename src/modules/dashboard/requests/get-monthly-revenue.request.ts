import { IsEnum, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum MonthlyRevenueRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly',
}

export class GetMonthlyRevenueRequest {
  @ApiPropertyOptional({
    description: 'Time range for monthly revenue data',
    enum: MonthlyRevenueRangeEnum,
    example: MonthlyRevenueRangeEnum.Monthly,
    default: MonthlyRevenueRangeEnum.Monthly,
  })
  @IsOptional()
  @IsEnum(MonthlyRevenueRangeEnum)
  @Transform(({ value }) => value || MonthlyRevenueRangeEnum.Monthly)
  range: MonthlyRevenueRangeEnum = MonthlyRevenueRangeEnum.Monthly;
}
