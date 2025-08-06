import { IsEnum, IsOptional } from 'class-validator';

export enum SummaryRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly'
}

export class GetSummaryRequest {
  @IsOptional()
  @IsEnum(SummaryRangeEnum)
  range?: SummaryRangeEnum = SummaryRangeEnum.Monthly;
}