import { Mapper } from '@common/database/contracts/mapper';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';

@Injectable()
export class ShopMapper extends Mapper<ShopEntity, ShopDto> {
  constructor(
    @Inject(forwardRef(() => BranchMapper))
    private readonly branchMapper: BranchMapper,
  ) {
    super();
  }

  entityToDto(entity: ShopEntity): ShopDto {
    if (entity)
      return {
        id: entity.id,
        name: entity.name,
        rate: parseFloat(entity.rate),
        category: entity.category,
        description: entity.description,
        mobileNumber: entity.mobileNumber,
        branches: entity.branches?.length
          ? entity.branches.map(
              this.branchMapper.entityToDto.bind(this.branchMapper),
            )
          : [],
      };
  }

  dtoToEntity(dto: ShopDto): Partial<ShopEntity> {
    const entity = new ShopEntity();

    entity.name = dto.name;
    entity.rate = dto.rate?.toString();
    entity.category = dto.category;
    entity.mobileNumber = dto.mobileNumber;
    entity.description = dto.description;
    entity.branches = dto.branches?.map(
      this.branchMapper.dtoToEntity.bind(this.branchMapper),
    );

    return entity;
  }
}
