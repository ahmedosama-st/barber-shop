import { IsEnum, IsOptional } from 'class-validator';

export enum TopServicesRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly'
}

export class GetTopServicesRequest {
  @IsOptional()
  @IsEnum(TopServicesRangeEnum)
  range?: TopServicesRangeEnum = TopServicesRangeEnum.Monthly;
}