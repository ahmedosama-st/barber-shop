import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class BarberSpecializationMapper {
  static toEntity(
    dto: BarberSpecializationDto,
  ): Partial<BarberSpecializationEntity> {
    const entity = new BarberSpecializationEntity();

    entity.id = dto.id ? dto.id : (v4() as UUID);
    entity.service = ServiceMapper.toEntity(dto.service) as ServiceEntity;
    entity.yearsOfExperience = dto.yearsOfExperience;
    entity.priceOverride = dto.priceOverride ? dto.priceOverride : null;

    return entity;
  }
}
