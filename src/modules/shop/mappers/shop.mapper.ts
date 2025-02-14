import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { Collection } from '@common/helpers/collection';
import { MapOptions } from '@common/database/map-options.interface';
import { isNil } from 'lodash';

export class ShopMapper {
  static entityToDto(entity: ShopEntity, mapOptions?: MapOptions): ShopDto {
    return Collection.from({
      id: entity.id,
      name: entity.name,
      rate: parseFloat(entity.rate),
      description: entity.description,
      category: entity.category,
      branches:
        !isNil(mapOptions) && mapOptions.load?.includes('branches')
          ? entity.branches?.map((branch) =>
              BranchMapper.entityToDto(branch),
            ) ?? []
          : undefined,
    }).fold();
  }

  static dtoToEntity(dto: ShopDto): Partial<ShopEntity> {
    const entity = new ShopEntity();
    entity.id = dto.id ?? (v4() as UUID);
    entity.name = dto.name;
    entity.rate = dto.rate?.toString();
    entity.category = dto.category;
    entity.description = dto.description;
    entity.branches =
      (dto.branches?.map(BranchMapper.dtoToEntity) as BranchEntity[]) ?? [];

    return entity;
  }
}
