import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { EntityManager, In, Repository, SelectQueryBuilder } from 'typeorm';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { ShopService } from '@modules/shop/services/shop.service';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';
import { FilterBranchesRequest } from '@modules/branch/requests/filter-branches.request';
import { EARTH_RADIUS_KM } from '@common/constants';
import { plainToInstance } from 'class-transformer';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import dayjs from 'dayjs';
import { SettingsService } from '@modules/settings/services/settings.service';
import { QrcodeService } from '@common/qrcode.service';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { UpdateBranchServicesRequest } from '@modules/branch/requests/update-branch-services.request';
import { ServiceService } from '@modules/service/services/service.service';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { UpdateBranchWorkingHoursRequest } from '@modules/branch/requests/update-branch-working-hours.request';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
    private readonly shopService: ShopService,
    private readonly settingsService: SettingsService,
    private readonly qrcodeService: QrcodeService,
    private readonly serviceService: ServiceService,
    private readonly workingHourService: WorkingHoursService,
    private readonly exclusionRepository: WorkingHourExclusionRepository,
  ) {}

  async create(shopId: UUID, createBranchRequest: CreateBranchRequest) {
    return await this.branchRepository.manager.transaction(
      async (entityManager: EntityManager) => {
        const shop = await this.shopService.findById(shopId);

        const existingBranch = await entityManager.findOne(BranchEntity, {
          where: { phoneNumber: createBranchRequest.phoneNumber },
        });

        if (existingBranch) {
          throw new BadRequestException(
            'Branch Already Exists',
            'Branch with the same phone number already exists',
          );
        }

        const branchEntity = BranchMapper.toEntity({
          ...plainToInstance(BranchDto, createBranchRequest),
          shop,
        });

        branchEntity.qrcode = await this.qrcodeService.generateBranchQrcode(
          branchEntity.id,
        );
        const branch = await entityManager.save(BranchEntity, branchEntity);
        return plainToInstance(BranchDto, branch);
      },
    );
  }

  async findById(branchId: UUID, userId: UUID) {
    const query = this.buildBaseQuery(userId);

    query.where('branch.id = :branchId', { branchId });
    query.leftJoinAndSelect('branch.workingHours', 'workingHours');
    query.leftJoinAndSelect('branch.services', 'services');
    query.groupBy(
      'shop.id, branch.id, workingHours.id, services.id, barbers.id, barberUser.id',
    );

    const { entities, raw } = await query.getRawAndEntities();
    if (!entities.length || !raw) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }
    const branch = entities[0];

    branch.isOpen = raw[0].isOpen;
    branch.isFavorite = raw[0].isFavorite;

    return plainToInstance(BranchDto, branch, {
      excludeExtraneousValues: true,
    });
  }

  async update(
    shopId: UUID,
    branchId: UUID,
    updateBranchRequest: UpdateBranchRequest,
  ) {
    await this.shopService.findById(shopId);

    const branch = await this.branchRepository.findOne({
      where: { id: branchId, shop: { id: shopId } },
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    if (updateBranchRequest.phoneNumber) {
      const existingBranch = await this.branchRepository.findOne({
        where: { phoneNumber: updateBranchRequest.phoneNumber },
      });

      if (existingBranch && existingBranch.id !== branchId) {
        throw new BadRequestException(
          'Branch Already Exists',
          'Branch with the same phone number already exists',
        );
      }
    }

    await this.branchRepository.update(branchId, updateBranchRequest);

    const updatedBranch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['shop', 'workingHours', 'services', 'barbers'],
    });

    return plainToInstance(BranchDto, updatedBranch, {
      excludeExtraneousValues: true,
    });
  }

  async delete(shopId: UUID, branchId: UUID): Promise<void> {
    await this.shopService.findById(shopId);
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['shop', 'services', 'workingHours', 'users', 'barbers'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    await this.branchRepository.delete(branchId);
  }

  async findAll(
    filters: FilterBranchesRequest,
    limit: number,
    offset: number,
    userId: UUID,
  ) {
    let query = this.buildBaseQuery(userId);
    query = await this.applyFilters(query, filters);
    query.leftJoinAndSelect('branch.barbers', 'barbers');
    query.leftJoinAndSelect('barbers.user', 'barberUser');
    query.leftJoinAndSelect('branch.services', 'services');
    query.limit(limit).offset(offset).addOrderBy('shop.rate', 'DESC');

    const branches = await query.getRawAndEntities();

    return branches.entities.map((branch, idx) => {
      branch.isFavorite = branches.raw[idx].isFavorite;
      branch.isOpen = branches.raw[idx].isOpen;
      return plainToInstance(BranchDto, branch, {
        excludeExtraneousValues: true,
      });
    });
  }

  async updateRating(
    branchId: UUID,
    avgBranchRating: number,
  ): Promise<BranchDto> {
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['shop'],
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    branch.rating = avgBranchRating;

    return plainToInstance(BranchDto, this.branchRepository.save(branch));
  }

  async findBranchesByShopId(shopId: UUID) {
    const branches = await this.branchRepository.find({
      where: { shop: { id: shopId } },
      relations: ['workingHours', 'services', 'barbers'],
    });

    if (!branches || branches.length === 0) {
      throw new NotFoundException(
        'Branches Not Found',
        `No branches found for shop with id ${shopId}`,
      );
    }
    return plainToInstance(BranchDto, branches, {
      excludeExtraneousValues: true,
    });
  }

  async findServicesByBranchId(branchId: UUID) {
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['services'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    if (!branch.services || branch.services.length === 0) {
      throw new NotFoundException(
        'Services Not Found',
        `No services found for branch with id ${branchId}`,
      );
    }

    return plainToInstance(ServiceDto, branch.services, {
      excludeExtraneousValues: true,
    });
  }

  async updateBranchServices(
    branchId: UUID,
    updateBranchServicesRequest: UpdateBranchServicesRequest,
  ): Promise<void> {
    const { serviceIds, operation } = updateBranchServicesRequest;

    // Step 1: Find the branch with its current services
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['services'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    // Step 2: Fetch requested services
    const services = (
      await this.serviceService.findBy({
        id: In(serviceIds),
      })
    ).map(ServiceMapper.toEntity) as ServiceEntity[];

    // Step 3: Validate all requested service IDs exist
    const foundServiceIds = new Set(services.map((s) => s.id));
    const missingIds = serviceIds.filter((id) => !foundServiceIds.has(id));

    if (missingIds.length > 0) {
      throw new NotFoundException(
        'Some Services Not Found',
        `Services with IDs [${missingIds.join(', ')}] not found.`,
      );
    }

    // Step 4: Perform attach or detach operation
    switch (operation) {
      case 'attach': {
        const existingIds = new Set(branch.services.map((s) => s.id));
        const newServices = services.filter((s) => !existingIds.has(s.id));

        if (newServices.length === 0) {
          return; // No-op: All services already attached
        }

        branch.services = [...branch.services, ...newServices];
        break;
      }

      case 'detach': {
        const detachIds = new Set(serviceIds);
        branch.services = branch.services.filter((s) => !detachIds.has(s.id));
        break;
      }

      default:
        throw new BadRequestException(`Invalid operation: ${operation}`);
    }

    // Step 5: Save updated branch
    await this.branchRepository.save(branch);
  }

  async updateBranchWorkingHours(
    branchId: UUID,
    updateBranchWorkingHoursRequest: UpdateBranchWorkingHoursRequest,
  ) {
    const { operation, workingHourIds } = updateBranchWorkingHoursRequest;

    // Step 1: Find the branch with its current services
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['workingHours'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    // Step 2: Fetch requested services
    const workingHours = (
      await this.workingHourService.findBy({
        id: In(workingHourIds),
      })
    ).map(WorkingHourMapper.toEntity) as WorkingHourEntity[];

    // Step 3: Validate all requested service IDs exist
    const foundWorkingHourIds = new Set(workingHours.map((s) => s.id));
    const missingIds = workingHourIds.filter(
      (id) => !foundWorkingHourIds.has(id),
    );

    if (missingIds.length > 0) {
      throw new NotFoundException(
        'Some working hours not found',
        `Working hours with IDs [${missingIds.join(', ')}] not found.`,
      );
    }

    // Step 4: Perform attach or detach operation
    switch (operation) {
      case 'attach': {
        const existingIds = new Set(branch.workingHours.map((s) => s.id));
        const newWorkingHours = workingHours.filter(
          (s) => !existingIds.has(s.id),
        );

        if (newWorkingHours.length === 0) {
          return; // No-op: All working hours already attached
        }

        branch.workingHours = [...branch.workingHours, ...newWorkingHours];
        break;
      }

      case 'detach': {
        const detachIds = new Set(workingHourIds);
        branch.workingHours = branch.workingHours.filter(
          (s) => !detachIds.has(s.id),
        );
        break;
      }

      default:
        throw new BadRequestException(`Invalid operation: ${operation}`);
    }

    // Step 5: Save updated branch
    await this.branchRepository.save(branch);
  }

  async findBranchWorkingHours(branchId: UUID) {
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['workingHours'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    return plainToInstance(WorkingHourDto, branch.workingHours, {
      excludeExtraneousValues: true,
    });
  }

  async findBranchWorkingHourExclusions(branchId: UUID) {
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    const exclusions = await this.exclusionRepository.find({
      where: {
        entityType: 'BranchEntity',
        entityId: branchId,
      },
    });

    return plainToInstance(WorkingHourExclusionDto, exclusions, {
      excludeExtraneousValues: true,
    });
  }

  private buildBaseQuery(userId: UUID) {
    const query = this.branchRepository.createQueryBuilder('branch');

    // Join branches table
    query.leftJoinAndSelect('branch.shop', 'shop');
    query.leftJoinAndSelect('branch.barbers', 'barbers');
    query.leftJoinAndSelect('barbers.user', 'barberUser');

    // Add `isOpen` column
    query.addSelect(
      `CASE 
    WHEN EXISTS (
      SELECT 1 
      FROM branches_working_hours bw
      JOIN working_hours workingHour ON workingHour.id = bw.working_hour_id
      WHERE 
        bw.branch_id = branch.id AND
        workingHour.start_time <= :currentTime AND 
        workingHour.end_time >= :currentTime AND
        workingHour.day = :currentDay
    ) THEN TRUE
    ELSE FALSE
  END`,
      'isOpen',
    );

    const currentTime = dayjs().format('HH:mm'); // Get current time in UTC
    const currentDay = dayjs().format('dddd').toUpperCase(); // Get current day in UTC
    query.setParameters({ currentTime, currentDay });

    // Add `isFavorite` column
    if (userId) {
      query.addSelect(
        `CASE 
      WHEN EXISTS (
        SELECT 1 FROM user_favorite_branches favorite 
        WHERE 
          favorite.branch_id = branch.id AND
          favorite.user_id = :userId
      ) THEN TRUE
      ELSE FALSE
    END`,
        'isFavorite',
      );

      query.setParameter('userId', userId);
    } else {
      query.addSelect('FALSE', 'isFavorite');
    }

    return query;
  }

  private async applyFilters(
    query: SelectQueryBuilder<BranchEntity>,
    filters: FilterBranchesRequest,
  ) {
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

      query.andWhere(
        `(${EARTH_RADIUS_KM} * 
      ACOS(
        COS(RADIANS(:latitude)) * 
        COS(RADIANS(branch.latitude)) * 
        COS(RADIANS(branch.longitude) - RADIANS(:longitude)) + 
        SIN(RADIANS(:latitude)) * 
        SIN(RADIANS(branch.latitude))
      )
    ) <= :radius`,
        {
          radius: await this.settingsService.getSettingsByKey(
            'radiusThresholdInKM',
          ),
        },
      );
    }

    // Filter by shop name (case-insensitive)
    if (filters?.name) {
      query.andWhere('shop.name ILIKE :name', { name: `%${filters.name}%` });
    }

      if (filters?.shopId) {
       query.andWhere('shop.id = :shopId', { shopId: filters.shopId });
    }

    // Filter by minimum rate
    if (filters?.rate) {
      query.andWhere('shop.rate >= :rate', { rate: filters.rate });
    }

    // Filter by "open now" condition
    if (filters?.openNow) {
      query.andWhere(
        `CASE 
      WHEN EXISTS (
        SELECT 1 
        FROM branches_working_hours bw
        JOIN working_hours workingHour ON workingHour.id = bw.working_hour_id
        WHERE 
          bw.branch_id = branch.id AND
          workingHour.start_time <= :currentTime AND 
          workingHour.end_time >= :currentTime AND
          workingHour.day = :currentDay
      ) THEN TRUE
      ELSE FALSE
        END`,
      );
    }

    // Filter by services
    if (filters?.services?.length) {
      query.leftJoin('branch.services', 'service');
      query.andWhere('service.name IN (:...services)', {
        services: filters.services,
      });
    }

    if (filters?.barberName) {
      query.andWhere('barberUser.username ILIKE :barberName', {
        barberName: `%${filters.barberName}%`,
      });
    }

    if (filters?.branchIds?.length) {
      query.andWhere('branch.id IN (:...branchIds)', {
        branchIds: filters.branchIds,
      });
    }

    return query;
  }
}
