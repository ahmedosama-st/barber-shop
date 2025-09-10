import { IsDateString, IsNotEmpty } from 'class-validator';
import { IsAfter } from '@common/validators/is-after.validator';
import { IsNotInPast } from '@common/validators/is-not-in-past.validator';

export class BarberVacationRequest {
  @IsDateString({ strict: true })
  @IsNotEmpty()
  @IsNotInPast()
  from: Date;

  @IsDateString({ strict: true })
  @IsNotEmpty()
  @IsAfter('from', { message: `'to' date must be after 'from' date` })
  to: Date;
}
