import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { EntityManager, Repository, SelectQueryBuilder } from 'typeorm';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { ShopService } from '@modules/shop/services/shop.service';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { ServiceService } from '@modules/service/services/service.service';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';
import { FilterBranchesRequest } from '@modules/branch/requests/filter-branches.request';
import { EARTH_RADIUS_KM } from '@common/constants';
import { plainToInstance } from 'class-transformer';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import dayjs from 'dayjs';
import { SettingsService } from '@modules/settings/services/settings.service';
import { QrcodeService } from '@common/qrcode.service';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
    private readonly shopService: ShopService,
    private readonly workingHoursService: WorkingHoursService,
    private readonly servicesService: ServiceService,
    private readonly settingsService: SettingsService,
    private readonly qrcodeService: QrcodeService,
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

        if (branchEntity.workingHours && branchEntity.workingHours.length > 0) {
          const validatedWorkingHours = [];
          for (const workingHour of branchEntity.workingHours) {
            const persistedWorkingHour =
              await this.workingHoursService.findOrCreate(workingHour);
            validatedWorkingHours.push(persistedWorkingHour);
          }
          branchEntity.workingHours = validatedWorkingHours;
        }

        if (branchEntity.services && branchEntity.services.length > 0) {
          const validatedServices = [];
          for (const service of branchEntity.services) {
            const persistedService =
              await this.servicesService.findOrCreate(service);
            validatedServices.push(persistedService);
          }
          branchEntity.services = validatedServices;
        }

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
    query.leftJoinAndSelect('branch.barbers', 'barbers');
    query.leftJoinAndSelect('barbers.user', 'barberUser');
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

    return plainToInstance(BranchDto, branch);
  }

  async update(
    shopId: UUID,
    branchId: UUID,
    updateBranchRequest: UpdateBranchRequest,
  ) {
    await this.shopService.findById(shopId);

    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['services', 'workingHours', 'shop'],
    });

    const { workingHours, services, removeWorkingHours, removeServices } =
      updateBranchRequest;

    // Validate and remove working hours directly from branch relationships
    if (removeWorkingHours && removeWorkingHours.length > 0) {
      branch.workingHours = this.validateAndRemoveRelations(
        removeWorkingHours,
        branch.workingHours,
        'Working Hours Not Found',
      );
    }

    // Validate and remove services directly from branch relationships
    if (removeServices && removeServices.length > 0) {
      branch.services = this.validateAndRemoveRelations(
        removeServices,
        branch.services,
        'Services Not Found',
      );
    }

    // Add or update new working hours
    if (workingHours && workingHours.length > 0) {
      branch.workingHours = (await this.addOrUpdateRelations(
        workingHours,
        branch.workingHours,
        this.workingHoursService,
      )) as WorkingHourEntity[];
    }

    // Add or update new services
    if (services && services.length > 0) {
      branch.services = (await this.addOrUpdateRelations(
        services,
        branch.services,
        this.servicesService,
      )) as ServiceEntity[];
    }

    const updatedBranch = await this.branchRepository.save(branch);

    return plainToInstance(BranchDto, updatedBranch);
  }

  async delete(shopId: UUID, branchId: UUID): Promise<void> {
    await this.shopService.findById(shopId);
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['shop', 'services', 'workingHours', 'users'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    branch.services = [];
    branch.workingHours = [];
    branch.shop = null;
    branch.users = [];

    await this.branchRepository.save(branch);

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
    query.leftJoinAndSelect(
      'branch.barbers',
      'barbers',
      'barbers.rating >= 4.5',
    );
    query.leftJoinAndSelect('barbers.user', 'barberUser');
    query.limit(limit).offset(offset).addOrderBy('shop.rate', 'DESC');

    const branches = await query.getRawAndEntities();

    return branches.entities.map((branch, idx) => {
      branch.isFavorite = branches.raw[idx].isFavorite;
      branch.isOpen = branches.raw[idx].isOpen;
      return plainToInstance(BranchDto, branch);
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

  private validateAndRemoveRelations<T>(
    idsToRemove: UUID[] | undefined,
    currentRelations: T[],
    notFoundMessage: string,
  ): T[] {
    if (!idsToRemove || idsToRemove.length === 0) {
      return currentRelations;
    }

    const remainingRelations = currentRelations.filter(
      (relation) => !idsToRemove.includes(relation['id']),
    );

    if (
      remainingRelations.length !==
      currentRelations.length - idsToRemove.length
    ) {
      throw new NotFoundException(
        notFoundMessage,
        'One or more items not found in the branch',
      );
    }

    return remainingRelations;
  }

  private async addOrUpdateRelations<T>(
    newRelations: T[] | undefined,
    currentRelations: T[],
    service: { findOrCreate: (data: T) => Promise<T> },
  ): Promise<T[]> {
    if (newRelations && newRelations.length > 0) {
      const persistedRelations = await Promise.all(
        newRelations.map((relation) => service.findOrCreate(relation)),
      );
      return [...currentRelations, ...persistedRelations];
    }
    return currentRelations;
  }

  private buildBaseQuery(userId: UUID) {
    const query = this.branchRepository.createQueryBuilder('branch');

    // Join branches table
    query.leftJoinAndSelect('branch.shop', 'shop');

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

    // Filter by minimum rate
    if (filters?.rate) {
      query.andWhere('shop.rate >= :rate', { rate: filters.rate });
    }

    // Filter by "open now" condition
    if (filters?.openNow) {
      query.andWhere(`isOpen = TRUE`);
    }

    // Filter by services
    if (filters?.services?.length) {
      query.leftJoin('branch.services', 'service');
      query.andWhere('service.name IN (:...services)', {
        services: filters.services,
      });
    }

    return query;
  }
}
