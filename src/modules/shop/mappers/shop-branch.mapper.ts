import { ShopEntity } from '../entities/shop.entity';
import { Injectable } from '@nestjs/common';
import { Mapper } from '@common/database/contracts/mapper';
import { ShopBranchDto } from '@modules/shop/dtos/shop-branch.dto';

@Injectable()
export class ShopBranchMapper extends Mapper<ShopEntity, ShopBranchDto[]> {
  entityToDto(entity: ShopEntity): ShopBranchDto[] {
    if (!entity.branches || entity.branches.length === 0) {
      return [];
    }

    return entity.branches.map((branch) => ({
      id: branch.id,
      name: entity.name,
      rate: entity.rate,
      category: entity.category,
      description: entity.description,
      shopId: entity.id,
      latitude: branch.latitude,
      longitude: branch.longitude,
      countryCode: branch.countryCode,
      phoneNumber: branch.phoneNumber,
      thumbnailUrl: branch.thumbnailUrl,
      street: branch.street,
      city: branch.city,
      buildingNumber: branch.buildingNumber,
      postalCode: branch.postalCode,
    }));
  }

  // Reverse mapping is not implemented as per your request.
  dtoToEntity(dto: ShopBranchDto[]): never {
    throw new Error('Reverse mapping is not supported for ShopBranchMapper.');
  }
}
