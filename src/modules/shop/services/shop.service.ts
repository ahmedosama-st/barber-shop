import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ShopEntity } from '../entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UUID } from '@common/types/uuid.type';
import { CreateShopRequest } from '@modules/shop/requests/create-shop.request';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { UpdateShopRequest } from '@modules/shop/requests/update-shop.request';
import { ShopCreatedResponse } from '@modules/shop/responses/shop-created.response';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { instanceToPlain, plainToInstance } from 'class-transformer';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopRepository: Repository<ShopEntity>,
  ) {}

  async create(
    createShopRequest: CreateShopRequest,
  ): Promise<ShopCreatedResponse> {
    const preExist = await this.shopRepository.findOneBy({
      name: createShopRequest.name,
    });

    if (preExist) {
      throw new ConflictException('This shop already exists');
    }

    const entity = ShopMapper.dtoToEntity(createShopRequest);
    const createdEntity = await this.shopRepository.save(entity);

    return plainToInstance(ShopDto, createdEntity, {
      excludeExtraneousValues: true,
    });
  }

  async findById(id: UUID): Promise<ShopDto> {
    const entity = await this.shopRepository.findOne({
      where: { id },
      relations: {
        branches: {
          workingHours: true,
          services: true,
          shop: true,
        },
      },
    });

    if (!entity) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }

    return plainToInstance(ShopDto, entity);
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

    await this.shopRepository.update(id, instanceToPlain(updateShopRequest));

    return await this.findById(id);
  }

  async deleteShop(id: UUID): Promise<void> {
    const result = await this.shopRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }
  }
}
