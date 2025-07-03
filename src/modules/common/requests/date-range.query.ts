import { IsDateString, IsNotEmpty } from 'class-validator';
import { IsAfter } from '@common/validators/is-after.validator';

export class DateRangeQuery {
  @IsDateString()
  @IsNotEmpty()
  from: Date;

  @IsDateString()
  @IsNotEmpty()
  @IsAfter('from', { message: `'to' date must be after 'from' date` })
  to: Date;
}
