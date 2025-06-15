import { UUID } from '@common/types/uuid.type';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

export class GetBarberScheduleRequest {
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(4, { each: true })
  @ArrayUnique()
  services: UUID[];
}
