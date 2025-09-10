import { UUID } from '@common/types/uuid.type';
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsUUID,
} from 'class-validator';

export class GetBarberScheduleRequest {
  barberId: UUID;

  @IsNotEmpty()
  @IsDateString({ strict: true })
  date: Date;

  @IsNotEmpty()
  @IsPositive()
  duration: number;

  @IsOptional()
  @IsUUID(4)
  branchId?: UUID;
}
