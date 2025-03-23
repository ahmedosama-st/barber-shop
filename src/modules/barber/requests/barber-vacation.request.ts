import { IsDateString, IsNotEmpty } from 'class-validator';
import { IsNotBefore } from '@common/validators/is-not-before.validator';

export class BarberVacationRequest {
  @IsNotEmpty()
  @IsDateString()
  from: Date;

  @IsNotEmpty()
  @IsDateString()
  @IsNotBefore('from', { message: '`to` cannot be before `from`' })
  to: Date;
}
