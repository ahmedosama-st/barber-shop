import { Mapper } from '@common/database/contracts/mapper';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { Injectable } from '@nestjs/common';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Injectable()
export class ShopMapper extends Mapper<ShopEntity, ShopDto> {
  constructor(private readonly serviceMapper: ServiceMapper) {
    super();
  }

  entityToDto(entity: ShopEntity): ShopDto {
    return {
      id: entity.id,
      name: entity.name,
      latitude: entity.latitude,
      longitude: entity.longitude,
      pictureUrl: entity.pictureUrl,
      rate: parseFloat(entity.rate),
      category: entity.category,
      description: entity.description,
      services: entity.services?.length
        ? entity.services.map(
            this.serviceMapper.entityToDto.bind(this.serviceMapper),
          )
        : [],
      mobileNumber: entity.mobileNumber,
      workingHours: entity.workingHours,
    };
  }

  dtoToEntity(dto: ShopDto): Partial<ShopEntity> {
    const entity = new ShopEntity();

    entity.name = dto.name;
    entity.latitude = dto.latitude;
    entity.longitude = dto.longitude;
    entity.pictureUrl = dto.pictureUrl;
    entity.rate = dto.rate?.toString();
    entity.category = dto.category;
    entity.description = dto.description;
    entity.services = dto.services?.map(
      this.serviceMapper.dtoToEntity.bind(this.serviceMapper),
    );
    entity.mobileNumber = dto.mobileNumber;
    entity.workingHours = dto.workingHours;

    return entity;
  }
}
