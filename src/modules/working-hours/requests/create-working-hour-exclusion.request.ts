import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { WORKING_HOURS_VALIDATOR } from '@common/constants';
import { IsNotBefore } from '@common/validators/is-not-before.validator';

export class CreateWorkingHourExclusionRequest {
  @IsNotEmpty()
  @IsDateString()
  from: Date;

  @IsOptional()
  @IsDateString()
  @IsNotBefore('from', { message: '`to` cannot be before `from`' })
  to: Date;

  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  startTime: string;

  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  endTime: string;
}
