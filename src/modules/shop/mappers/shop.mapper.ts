import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class ShopMapper {
  static entityToDto(entity: ShopEntity): ShopDto {
    return {
      id: entity.id,
      name: entity.name,
      rate: parseFloat(entity.rate),
      description: entity.description,
      category: entity.category,
      branches: entity.branches?.map(BranchMapper.entityToDto) ?? [],
    };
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
