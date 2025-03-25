import {
  ArrayUnique,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsAfter } from '@common/validators/is-after.validator';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateShiftRequest {
  @ApiProperty({
    description: 'Array of working hours, each having a unique day',
    type: [CreateWorkingHourRequest],
  })
  @IsArray()
  @Type(() => CreateWorkingHourRequest)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  @ArrayUnique((workingHour: CreateWorkingHourRequest) => workingHour.day)
  workingHours: CreateWorkingHourRequest[];

  @ApiPropertyOptional({
    description: 'The start date of the shift (ISO 8601 format)',
    type: String,
    example: '2024-01-01T08:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  from?: Date;

  @ApiPropertyOptional({
    description:
      'The end date of the shift (ISO 8601 format). Must be after `from`.',
    type: String,
    example: '2024-01-01T17:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  @IsAfter('from', { message: '`to` date must be after `from`' })
  to?: Date;
}
