import { IsDateString, IsNotEmpty } from 'class-validator';

export class DateRangeQuery {
  @IsDateString()
  @IsNotEmpty()
  from: string;
  @IsDateString()
  @IsNotEmpty()
  to: string;
}
