import { UUID } from '@common/types/uuid.type';
import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

export class CreateSpecialityRequest {
  @IsUUID(4)
  @IsNotEmpty()
  serviceId: UUID;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  yearsOfExperience: number;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  priceOverride: number;
}
