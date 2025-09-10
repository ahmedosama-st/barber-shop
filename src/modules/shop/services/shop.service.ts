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
import { CompanyProfileDto } from '@modules/shop/dtos/company-profile.dto';
import { RolesEnum } from '@common/enums/roles.enum';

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
      relations: ['category'],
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
      this.logger.warn(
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
    const shops = await this.shopRepository.find({
      relations: ['category'],
    });

    if (!shops || shops.length === 0) {
      this.logger.warn('No shops found', 'ShopService.findAll');
      throw new NotFoundException('No shops found');
    }

    return plainToInstance(ShopDto, shops, {
      excludeExtraneousValues: true,
    });
  }

  async getCompanyProfile(ownerId?: UUID): Promise<CompanyProfileDto> {
    let shopQuery = this.shopRepository
      .createQueryBuilder('shop')
      .leftJoinAndSelect('shop.branches', 'branch')
      .leftJoinAndSelect('shop.users', 'user')
      .leftJoinAndSelect('branch.barbers', 'barber')
      .leftJoinAndSelect('barber.user', 'barberUser');

    if (ownerId) {
      shopQuery = shopQuery
        .innerJoin('shop.users', 'owner')
        .where('owner.id = :ownerId', { ownerId });
    }

    const shop = await shopQuery.getOne();

    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    // Count active branches
    const activeBranches =
      shop.branches?.filter((branch) => branch.isActive).length || 0;

    // Count employees from shop users (excluding customers)
    const shopEmployees =
      shop.users?.filter((user) => user.role !== RolesEnum.Customer) || [];

    // Count employees from branch barbers
    const branchEmployees =
      shop.branches?.flatMap(
        (branch) => branch.barbers?.map((barber) => barber.user) || [],
      ) || [];

    // Combine all employees and remove duplicates by user ID
    const allEmployees = [...shopEmployees, ...branchEmployees];
    const uniqueEmployees = allEmployees.filter(
      (user, index, self) => index === self.findIndex((u) => u.id === user.id),
    );

    const activeEmployees = uniqueEmployees.filter(
      (user) => user.isActive,
    ).length;
    const inactiveEmployees = uniqueEmployees.filter(
      (user) => !user.isActive,
    ).length;

    const companyProfile: CompanyProfileDto = {
      company: {
        name: shop.company_name || shop.name,
        commercial_registration_number:
          shop.commercial_registration_number || '',
        iban: shop.iban || '',
      },
      summary: {
        active_branches: activeBranches,
        active_employees: activeEmployees,
        inactive_employees: inactiveEmployees,
      },
    };

    return plainToInstance(CompanyProfileDto, companyProfile, {
      excludeExtraneousValues: true,
    });
  }
}
