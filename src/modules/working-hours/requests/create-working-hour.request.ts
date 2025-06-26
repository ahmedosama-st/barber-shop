import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DaysEnum } from '@common/enums/days.enum';
import { WORKING_HOURS_VALIDATOR } from '@common/constants';

export class CreateWorkingHourRequest {
  @ApiProperty({
    description: 'Day of the week for the working hour',
    enum: DaysEnum,
    example: DaysEnum.MONDAY,
  })
  @IsNotEmpty()
  @IsEnum(DaysEnum)
  day: string;

  @ApiProperty({
    description: 'Start time for the working hour in HH:mm format',
    example: '09:00',
    pattern: WORKING_HOURS_VALIDATOR.pattern.source,
  })
  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  startTime: string;

  @ApiProperty({
    description: 'End time for the working hour in HH:mm format',
    example: '17:00',
    pattern: WORKING_HOURS_VALIDATOR.pattern.source,
  })
  @IsNotEmpty()
  @IsString()
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  endTime: string;
}
