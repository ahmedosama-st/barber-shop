import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { CategoryEntity } from '@modules/shop/entities/category.entity';

export class ShopMapper {
  static toEntity(dto: Partial<ShopDto> | CreateShopRequest): Partial<ShopEntity> {
    const entity = new ShopEntity();
    
    // Handle id - only exists in ShopDto, not in CreateShopRequest
    if ('id' in dto && dto.id) {
      entity.id = dto.id;
    } else {
      entity.id = v4() as UUID;
    }
    
    entity.name = dto.name;
    
    // Handle rate - might not exist in CreateShopRequest
    if ('rate' in dto && dto.rate !== undefined) {
      entity.rate = dto.rate;
    }
    
    // Handle categoryId from CreateShopRequest or ShopDto
    if ('categoryId' in dto && dto.categoryId) {
      entity.categoryId = dto.categoryId;
    }
    
    // Handle category object from ShopDto
    if ('category' in dto && dto.category) {
      entity.category = dto.category as CategoryEntity;
    }
    
    entity.description = dto.description;
    entity.company_name = dto.company_name;
    entity.commercial_registration_number = dto.commercial_registration_number;
    entity.iban = dto.iban;
    
    // Handle branches - only exists in ShopDto
    if ('branches' in dto && dto.branches) {
      entity.branches = dto.branches.map(BranchMapper.toEntity) as BranchEntity[];
    }

    return entity;
  }
}
