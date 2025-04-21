import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateSpecialityRequest } from '@modules/barber/requests/create-speciality.request';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { IsAfter } from '@common/validators/is-after.validator';

export class UpdateBarberRequest {
  @IsOptional()
  @IsString()
  name?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => CreateSpecialityRequest)
  specialties?: CreateSpecialityRequest[];

  @ApiProperty({
    description: 'Array of working hours, each having a unique day',
    type: [CreateWorkingHourRequest],
  })
  @IsArray()
  @Type(() => CreateWorkingHourRequest)
  @ValidateNested({ each: true })
  @IsOptional()
  @ArrayUnique((workingHour: CreateWorkingHourRequest) => workingHour.day)
  workingHours?: CreateWorkingHourRequest[];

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
