import { Mapper } from '@common/database/contracts/mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';

@Injectable()
export class BranchMapper extends Mapper<BranchEntity, BranchDto> {
  constructor(
    @Inject(forwardRef(() => ShopMapper))
    private readonly shopMapper: ShopMapper,
  ) {
    super();
  }

  entityToDto(entity: BranchEntity): BranchDto {
    return {
      startTime: entity.startTime,
      endTime: entity.endTime,
      latitude: entity.latitude,
      longitude: entity.longitude,
      shop: this.shopMapper.entityToDto(entity.shop),
    };
  }
  dtoToEntity(dto: BranchDto): Partial<BranchEntity> {
    const entity = new BranchEntity();

    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;
    entity.latitude = dto.latitude;
    entity.longitude = dto.longitude;

    return entity;
  }
}
