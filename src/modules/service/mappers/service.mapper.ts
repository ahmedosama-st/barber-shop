import { Mapper } from '@common/database/contracts/mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ServiceMapper extends Mapper<ServiceEntity, ServiceDto> {
  entityToDto(entity: ServiceEntity): ServiceDto {
    return {
      id: entity.id,
      name: entity.name,
      price: entity.price,
    };
  }

  dtoToEntity(dto: ServiceDto): Partial<ServiceEntity> {
    const entity = new ServiceEntity();

    entity.name = dto.name;
    entity.price = dto.price;

    return entity;
  }
}
