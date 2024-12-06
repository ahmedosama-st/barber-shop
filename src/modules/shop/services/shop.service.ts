import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateShopDto } from '../dto/createShop.dto';
import { Shop } from '../entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateShopDto } from '../dto/updateShop.dto';
import { Service } from '../entities/service.entity';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(Shop)
    private barberShopRepository: Repository<Shop>,

    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  async createShop(createShopDto: CreateShopDto) {
    const { services, ...shopDetails } = createShopDto;
    const shop = this.barberShopRepository.create(shopDetails);
    const savedShop = await this.barberShopRepository.save(shop);

    const serviceEntities = services.map((service) => {
      const serviceEntity = this.serviceRepository.create({
        ...service,
        shop: savedShop,
      });
      return this.serviceRepository.save(serviceEntity);
    });
    await Promise.all(serviceEntities);

    return this.barberShopRepository.findOne({
      where: { id: savedShop.id },
      relations: ['services'],
    });
  }

  async findAllShops(): Promise<Shop[]> {
    return this.barberShopRepository.find();
  }

  async updateShop(id: string, _updateShopDto: UpdateShopDto): Promise<Shop> {
    const barberShop = await this.barberShopRepository.preload({
      id: id,
      ..._updateShopDto,
    });
    if (!barberShop) {
      throw new NotFoundException(`BarberShop with ID "${id}" not found`);
    }
    return this.barberShopRepository.save(barberShop);
  }

  async deleteShop(id: string): Promise<void> {
    const result = await this.barberShopRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`BarberShop with _params "${id}" not found`);
    }
  }
}
