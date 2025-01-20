import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { DaysEnum } from '@common/enums/days.enum';
import { WORKING_HOURS_VALIDATOR } from '@common/constants';

class CreateWorkingHourProps extends PickType(WorkingHourDto, [
  'day',
  'endTime',
  'startTime',
]) {}
export class CreateWorkingHourRequest extends IntersectionType(
  CreateWorkingHourProps,
  WorkingHourDto,
) {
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
