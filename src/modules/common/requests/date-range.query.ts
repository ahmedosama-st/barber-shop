import { IsDateString, IsNotEmpty } from 'class-validator';
import { IsAfter } from '@common/validators/is-after.validator';

export class DateRangeQuery {
  @IsDateString()
  @IsNotEmpty()
  from: string;

  @IsDateString()
  @IsNotEmpty()
  @IsAfter('from', { message: `'to' must be after 'from' date` })
  to: string;
}
