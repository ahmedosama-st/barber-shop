import { IsEnum, IsOptional } from 'class-validator';
import { DateRangeQuery } from '@common/requests/date-range.query';
import { GroupByEnum } from '@common/enums/group-by.enum';

export class BarberStatsQuery extends DateRangeQuery {
  @IsEnum(GroupByEnum)
  @IsOptional()
  groupBy?: GroupByEnum; // Optional without default value
}
