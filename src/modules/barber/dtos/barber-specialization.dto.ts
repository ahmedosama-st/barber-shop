import { ServiceDto } from '@modules/service/dtos/service.dto';
import { Expose, Type } from 'class-transformer';
import { UUID } from '@common/types/uuid.type';

export class BarberSpecializationDto {
  @Expose()
  id: UUID;

  @Expose()
  yearsOfExperience: number;
  @Expose()
  @Type(() => ServiceDto)
  service: ServiceDto;
  @Expose()
  priceOverride: number;
}
