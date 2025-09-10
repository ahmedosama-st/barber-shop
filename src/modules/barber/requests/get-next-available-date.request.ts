import { IsNotEmpty, IsOptional, IsPositive, IsUUID } from 'class-validator';
import { UUID } from '@common/types/uuid.type';

export class GetNextAvailableDateRequest {
  @IsNotEmpty()
  @IsPositive()
  duration: number;

  @IsOptional()
  @IsUUID(4)
  branchId?: UUID;
}
