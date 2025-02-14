import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';

export class BranchMapper {
  static entityToDto(entity: BranchEntity, raw = null): BranchDto {
    return {
      id: entity.id,
      latitude: entity.latitude,
      longitude: entity.longitude,
      countryCode: entity.countryCode,
      phoneNumber: entity.phoneNumber,
      thumbnailUrl: entity.thumbnailUrl,
      buildingNumber: entity.buildingNumber,
      isOpen: raw?.isOpen,
      isFavorite: raw?.isFavorite,
      city: entity.city,
      postalCode: entity.postalCode,
      street: entity.street,
      shop: ShopMapper.entityToDto(entity.shop),
      services: entity.services?.map(ServiceMapper.entityToDto) ?? [],
      workingHours:
        entity.workingHours?.map(WorkingHourMapper.entityToDto) ?? [],
      barbers: entity.barbers?.map(BarberMapper.entityToDto) ?? [],
    };
  }

  static dtoToEntity(dto: BranchDto): Partial<BranchEntity> {
    const entity = new BranchEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.latitude = dto.latitude;
    entity.longitude = dto.longitude;
    entity.countryCode = dto.countryCode;
    entity.phoneNumber = dto.phoneNumber;
    entity.street = dto.street;
    entity.city = dto.city;
    entity.buildingNumber = dto.buildingNumber;
    entity.postalCode = dto.postalCode;
    entity.thumbnailUrl = dto.thumbnailUrl;
    entity.shop = ShopMapper.dtoToEntity(dto.shop as ShopDto) as ShopEntity;
    entity.services =
      (dto.services?.map(ServiceMapper.dtoToEntity) as ServiceEntity[]) ?? [];
    entity.workingHours =
      (dto.workingHours?.map(
        WorkingHourMapper.dtoToEntity,
      ) as WorkingHourEntity[]) ?? [];

    return entity;
  }
}
