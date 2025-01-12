import { Mapper } from '@common/database/contracts/mapper';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';

@Injectable()
export class ShopMapper extends Mapper<ShopEntity, ShopDto> {
  constructor(
    private readonly serviceMapper: ServiceMapper,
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
        pictureUrl: entity.pictureUrl,
        rate: parseFloat(entity.rate),
        category: entity.category,
        description: entity.description,
        mobileNumber: entity.mobileNumber,
        services: entity.services?.length
          ? entity.services.map(
              this.serviceMapper.entityToDto.bind(this.serviceMapper),
            )
          : [],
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
    entity.pictureUrl = dto.pictureUrl;
    entity.rate = dto.rate?.toString();
    entity.category = dto.category;
    entity.description = dto.description;
    entity.services = dto.services?.map(
      this.serviceMapper.dtoToEntity.bind(this.serviceMapper),
    );
    entity.mobileNumber = dto.mobileNumber;
    entity.branches = dto.branches?.map(
      this.branchMapper.dtoToEntity.bind(this.branchMapper),
    );

    return entity;
  }
}
