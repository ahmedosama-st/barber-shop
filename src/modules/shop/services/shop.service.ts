import {
  BadRequestException,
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
import { LoggerService } from '@common/logger.service';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopRepository: Repository<ShopEntity>,
    private readonly logger: LoggerService,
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

    const entity = ShopMapper.toEntity(createShopRequest);
    const createdEntity = await this.shopRepository.save(entity);

    return plainToInstance(ShopDto, createdEntity, {
      excludeExtraneousValues: true,
    });
  }

  async findById(id: UUID): Promise<ShopDto> {
    const entity = await this.shopRepository.findOne({
      where: { id },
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

  async updateRating(shopId: UUID): Promise<ShopDto> {
    const { avgShopRating } = await this.shopRepository
      .createQueryBuilder('shop')
      .leftJoinAndSelect('shop.branches', 'branch')
      .select('COALESCE(AVG(branch.rating), 0)', 'avgShopRating')
      .where('branch.shop_id = :shopId', { shopId })
      .getRawOne();

    if (!avgShopRating) {
      this.logger.error(
        'Failed to calculate shop rating',
        'ShopService.updateRating',
      );
      throw new BadRequestException('Something went wrong, please try again');
    }

    return plainToInstance(
      ShopDto,
      this.shopRepository.update(shopId, { rate: avgShopRating }),
    );
  }

  async findAll() {
    const shops = await this.shopRepository.find();

    if (!shops || shops.length === 0) {
      this.logger.warn('No shops found', 'ShopService.findAll');
      throw new NotFoundException('No shops found');
    }

    return plainToInstance(ShopDto, shops, {
      excludeExtraneousValues: true,
    });
  }
}
