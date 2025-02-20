import { ServiceEntity } from '@modules/service/entities/service.entity';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class ServiceMapper {
  static entityToDto(entity: ServiceEntity): ServiceDto {
    return {
      id: entity.id,
      name: entity.name,
      price: entity.price,
      averageDuration: entity.averageDuration,
    };
  }

  static dtoToEntity(dto: ServiceDto): Partial<ServiceEntity> {
    const entity = new ServiceEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.name = dto.name;
    entity.price = dto.price;
    entity.averageDuration = dto.averageDuration;

    return entity;
  }
}
