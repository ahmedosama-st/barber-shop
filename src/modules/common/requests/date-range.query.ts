import { IsDateString, IsNotEmpty } from 'class-validator';
import { IsAfter } from '@common/validators/is-after.validator';

export class DateRangeQuery {
  @IsDateString({ strict: true })
  @IsNotEmpty()
  from: Date;

  @IsDateString({ strict: true })
  @IsNotEmpty()
  @IsAfter('from', { message: `'to' date must be after 'from' date` })
  to: Date;
}
