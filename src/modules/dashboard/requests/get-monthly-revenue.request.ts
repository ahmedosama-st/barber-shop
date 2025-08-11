import { IsEnum, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export enum MonthlyRevenueRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly',
}

export class GetMonthlyRevenueRequest {
  @IsOptional()
  @IsEnum(MonthlyRevenueRangeEnum)
  @Transform(({ value }) => value || MonthlyRevenueRangeEnum.Monthly)
  range: MonthlyRevenueRangeEnum = MonthlyRevenueRangeEnum.Monthly;
}