import {
  ConflictException,
  forwardRef,
  Inject,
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
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ShopCreatedResponse } from '@modules/shop/responses/shop-created.response';
import { LoggerService } from '@common/logger.service';
import { Collection } from '@common/helpers/collection';
import { FilterShopsRequest } from '@modules/shop/requests/filter-shops.request';
import { utc } from 'moment';
import { EARTH_RADIUS_KM, RADIUS_THRESHOLD_KM } from '@common/constants';
import * as util from 'util';
import { flatMap, map } from 'lodash';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopEntity)
    private readonly shopRepository: Repository<ShopEntity>,
    @Inject(forwardRef(() => ShopMapper))
    private readonly shopMapper: ShopMapper,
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

    const entity = this.shopMapper.dtoToEntity(createShopRequest);
    const createdEntity = await this.shopRepository.save(entity);

    return this.shopMapper.entityToDto(createdEntity);
  }

  async findAll(limit: number, offset: number, filters: FilterShopsRequest) {
    const query = this.buildQuery(limit, offset, filters, this.shopRepository);

    const entities = await query.getMany();
    console.log('=>(shop.service.ts:55) entities.length', entities.length);
    this.logger.log(
      `All shops fetched successfully ${util.inspect(entities, false, null)}`,
    );

    return flatMap(entities, (shop) =>
      map(shop.branches, (branch) => ({
        name: shop.name,
        rate: shop.rate,
        category: shop.category,
        description: shop.description,
        id: branch.id,
        shopId: shop.id,
        latitude: branch.latitude,
        longitude: branch.longitude,
        countryCode: branch.countryCode,
        phoneNumber: branch.phoneNumber,
        thumbnailUrl: branch.thumbnailUrl,
      })),
    );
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

  private buildQuery(
    limit: number,
    offset: number,
    filters: FilterShopsRequest,
    shopRepository: Repository<ShopEntity>,
  ) {
    const query = shopRepository.createQueryBuilder('shop');

    // Join branches table
    query.leftJoinAndSelect('shop.branches', 'branch');

    if (filters.latitude && filters.longitude) {
      query.addSelect(
        `(${EARTH_RADIUS_KM} * 
    ACOS(
      COS(RADIANS(:latitude)) * 
      COS(RADIANS(branch.latitude)) * 
      COS(RADIANS(branch.longitude) - RADIANS(:longitude)) + 
      SIN(RADIANS(:latitude)) * 
      SIN(RADIANS(branch.latitude))
    )
  )`,
        'distance',
      );

      query.addOrderBy('distance', 'ASC').setParameters({
        latitude: filters.latitude,
        longitude: filters.longitude,
      });

      query
        .andWhere(
          `(${EARTH_RADIUS_KM} * 
    ACOS(
      COS(RADIANS(:latitude)) * 
      COS(RADIANS(branch.latitude)) * 
      COS(RADIANS(branch.longitude) - RADIANS(:longitude)) + 
      SIN(RADIANS(:latitude)) * 
      SIN(RADIANS(branch.latitude))
    )
  ) <= :radius`,
        )
        .setParameters({
          radius: RADIUS_THRESHOLD_KM,
        });
    }

    // Filter by shop name (case-insensitive)
    if (filters?.name) {
      query.andWhere('shop.name ILIKE :name', { name: `%${filters.name}%` });
    }

    // Filter by minimum rate
    if (filters?.rate) {
      query.andWhere('shop.rate >= :rate', { rate: filters.rate });
    }

    // Filter by "open now" condition using branches
    if (filters?.openNow) {
      console.log('=>(shop.service.ts:167) filters', filters);
      const currentTime = utc().format('HH:mm'); // Get current time in UTC
      query.leftJoin('branch.workingHours', 'workingHour');
      query.andWhere(
        `(
        workingHour.startTime <= :currentTime AND workingHour.endTime >= :currentTime
      )`,
        { currentTime },
      );
    }

    // Filter by services
    if (filters?.services?.length) {
      query.leftJoin('branch.services', 'service');
      query.andWhere('service.name IN (:...services)', {
        services: filters.services,
      });
    }

    // Apply limit and offset for pagination
    query
      .groupBy('shop.id, branch.id')
      .limit(limit)
      .offset(offset)
      .addOrderBy('shop.rate', 'DESC');

    return query;
  }
}
