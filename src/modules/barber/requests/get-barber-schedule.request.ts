import { UUID } from '@common/types/uuid.type';
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

export class GetBarberScheduleRequest {
  @IsNotEmpty()
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(4, { each: true })
  services: UUID[];

  @IsNotEmpty()
  @IsDateString()
  date: Date;
}
