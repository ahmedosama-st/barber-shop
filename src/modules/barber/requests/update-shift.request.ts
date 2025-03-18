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

export class UpdateShiftRequest {
  @IsArray()
  @Type(() => CreateWorkingHourRequest)
  @ValidateNested({ each: true })
  @IsNotEmpty()
  @ArrayUnique((workingHour: CreateWorkingHourRequest) => workingHour.day)
  workingHours: CreateWorkingHourRequest[];

  @IsOptional()
  @IsDateString()
  from?: Date;

  @IsOptional()
  @IsDateString()
  @IsAfter('from', { message: '`to` date must be after `from`' })
  to?: Date;
}
