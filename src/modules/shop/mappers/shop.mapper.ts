import { Mapper } from '@common/database/contracts/mapper';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

@Injectable()
export class ShopMapper extends Mapper<ShopEntity, ShopDto> {
  constructor(
    @Inject(forwardRef(() => BranchMapper))
    private readonly branchMapper: BranchMapper,
  ) {
    super();
  }

  entityToDto(entity: ShopEntity): ShopDto {
    return {
      id: entity.id,
      name: entity.name,
      rate: parseFloat(entity.rate),
      category: entity.category,
      description: entity.description,
      countryCode: entity.countryCode,
      phoneNumber: entity.phoneNumber,
      branches: entity.branches?.length
        ? entity.branches.map(
            this.branchMapper.entityToDto.bind(this.branchMapper),
          )
        : [],
    };
  }

  dtoToEntity(dto: ShopDto): Partial<ShopEntity> {
    const entity = new ShopEntity();
    console.log('=>(shop.mapper.ts:37) dto', dto);
    console.log('=>(shop.mapper.ts:39) entity', entity);
    entity.id = dto.id ?? (v4() as UUID);
    entity.name = dto.name;
    entity.rate = dto.rate?.toString();
    entity.category = dto.category;
    entity.countryCode = dto.countryCode;
    entity.phoneNumber = dto.phoneNumber;
    entity.description = dto.description;
    entity.branches = dto.branches?.map(
      this.branchMapper.dtoToEntity.bind(this.branchMapper),
    );

    return entity;
  }
}
