import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SummaryRangeEnum {
  Weekly = 'weekly',
  Monthly = 'monthly',
  Quarterly = 'quarterly',
  Yearly = 'yearly',
}

export class GetSummaryRequest {
  @ApiPropertyOptional({
    description: 'Time range for summary data',
    enum: SummaryRangeEnum,
    example: SummaryRangeEnum.Monthly,
    default: SummaryRangeEnum.Monthly,
  })
  @IsOptional()
  @IsEnum(SummaryRangeEnum)
  range?: SummaryRangeEnum = SummaryRangeEnum.Monthly;
}
