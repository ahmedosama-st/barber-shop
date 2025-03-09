import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { DaysEnum } from '@common/enums/days.enum';
import { WORKING_HOURS_VALIDATOR } from '@common/constants';

export class CreateWorkingHourRequest {
  @IsNotEmpty()
  @IsEnum(DaysEnum)
  day: string;

  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  startTime: string;

  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  endTime: string;
}
