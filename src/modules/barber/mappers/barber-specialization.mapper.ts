import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';

export class BarberSpecializationMapper {
  static entityToDto(
    entity: BarberSpecializationEntity,
  ): BarberSpecializationDto {
    return {
      service: ServiceMapper.entityToDto(entity.service),
      yearsOfExperience: entity.yearsOfExperience,
      priceOverride: entity.priceOverride,
    };
  }
  static dtoToEntity(
    dto: BarberSpecializationDto,
  ): Partial<BarberSpecializationEntity> {
    const entity = new BarberSpecializationEntity();

    entity.service = ServiceMapper.dtoToEntity(dto.service) as ServiceEntity;
    entity.yearsOfExperience = dto.yearsOfExperience;
    entity.priceOverride = dto.priceOverride ? dto.priceOverride : null;

    return entity;
  }
}
