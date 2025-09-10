import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum TopServicesRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly',
}

export class GetTopServicesRequest {
  @ApiPropertyOptional({
    description: 'Time range for top services data',
    enum: TopServicesRangeEnum,
    example: TopServicesRangeEnum.Monthly,
    default: TopServicesRangeEnum.Monthly,
  })
  @IsOptional()
  @IsEnum(TopServicesRangeEnum)
  range?: TopServicesRangeEnum = TopServicesRangeEnum.Monthly;
}
