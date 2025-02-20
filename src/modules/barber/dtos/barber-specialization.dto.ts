import { ServiceDto } from '@modules/service/dtos/service.dto';
import { Expose, Type } from 'class-transformer';

export class BarberSpecializationDto {
  @Expose()
  yearsOfExperience: number;
  @Expose()
  @Type(() => ServiceDto)
  service: ServiceDto;
  @Expose()
  priceOverride: number;
}
