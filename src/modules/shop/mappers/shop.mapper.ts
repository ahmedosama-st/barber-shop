import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class ShopMapper {
  static toEntity(dto: Partial<ShopDto>): Partial<ShopEntity> {
    const entity = new ShopEntity();
    entity.id = dto.id ?? (v4() as UUID);
    entity.name = dto.name;
    entity.rate = dto.rate;
    entity.category = dto.category;
    entity.description = dto.description;
    entity.company_name = dto.company_name;
    entity.commercial_registration_number = dto.commercial_registration_number;
    entity.iban = dto.iban;
    entity.branches =
      (dto.branches?.map(BranchMapper.toEntity) as BranchEntity[]) ?? undefined;

    return entity;
  }
}
