import { Injectable, NotFoundException } from '@nestjs/common';
import { ShopEntity } from '../entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ShopCreatedResponse } from '@modules/shop/responses/shop-created.response';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { LoggerService } from '@common/logger.service';
import { Collection } from '@common/helpers/collection';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopRepository: Repository<ShopEntity>,
    private readonly shopMapper: ShopMapper,
    private readonly logger: LoggerService,
  ) {}

  async create(
    createShopRequest: CreateShopRequest,
  ): Promise<ShopCreatedResponse> {
    const entity = this.shopMapper.dtoToEntity(createShopRequest);
    const createdEntity = await this.shopRepository.save(entity);

    return this.shopMapper.entityToDto(createdEntity);
  }

  async findAll(): Promise<PaginatedResults<ShopDto[]>> {
    const entities = await this.shopRepository.find({
      relations: ['services'],
    });

    this.logger.log(
      `All shops fetched successfully ${JSON.stringify(entities)}`,
    );

    return PaginatedResults.from(
      entities.map(this.shopMapper.entityToDto.bind(this.shopMapper)),
    );
  }

  async findById(id: UUID): Promise<ShopDto> {
    const entity = await this.shopRepository.findOne({
      where: { id },
      relations: ['services'],
    });

    // TODO: Change with problems interface
    if (!entity) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }

    return this.shopMapper.entityToDto(entity);
  }

  async update(
    id: UUID,
    updateShopRequest: UpdateShopRequest,
  ): Promise<ShopDto> {
    const entity = await this.shopRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }

    const partialEntity = Collection.from(
      this.shopMapper.dtoToEntity(updateShopRequest),
    )
      .without(['id', 'createdAt', 'updatedAt'])
      .fold();

    await this.shopRepository.update(id, partialEntity);

    return await this.findById(id);
  }

  async deleteShop(id: UUID): Promise<void> {
    const result = await this.shopRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }
  }
}
