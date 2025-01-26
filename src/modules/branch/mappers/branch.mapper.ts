import { Mapper } from '@common/database/contracts/mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { Collection } from '@common/helpers/collection';

@Injectable()
export class BranchMapper extends Mapper<BranchEntity, BranchDto> {
  constructor(
    private readonly workingHourMapper: WorkingHourMapper,
    private readonly serviceMapper: ServiceMapper,
    @Inject(forwardRef(() => ShopMapper))
    private readonly shopMapper: ShopMapper,
  ) {
    super();
  }

  entityToDto(entity: BranchEntity, raw = null): BranchDto {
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
      shop: Collection.from(this.shopMapper.entityToDto(entity.shop))
        .without(['branches'])
        .fold(),
      services:
        entity.services?.map(
          this.serviceMapper.entityToDto.bind(this.serviceMapper),
        ) ?? [],
      workingHours:
        entity.workingHours?.map(
          this.workingHourMapper.entityToDto.bind(this.workingHourMapper),
        ) ?? [],
    };
  }

  dtoToEntity(dto: BranchDto): Partial<BranchEntity> {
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
    entity.shop = this.shopMapper.dtoToEntity(dto.shop) as ShopEntity;
    entity.services = dto.services?.map(
      this.serviceMapper.dtoToEntity.bind(this.serviceMapper),
    );
    entity.workingHours = dto.workingHours?.map(
      this.workingHourMapper.dtoToEntity.bind(this.workingHourMapper),
    );

    return entity;
  }
}
