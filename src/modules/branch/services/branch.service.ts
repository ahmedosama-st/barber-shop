import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { ShopService } from '@modules/shop/services/shop.service';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { ServiceService } from '@modules/service/services/service.service';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';
import { FilterBranchesRequest } from '@modules/branch/requests/filter-branches.request';
import { EARTH_RADIUS_KM, RADIUS_THRESHOLD_KM } from '@common/constants';
import { utc } from 'moment';
import { Collection } from '@common/helpers/collection';

@Injectable()
export class BranchService {
  constructor(
    @InjectRepository(BranchEntity)
    private readonly branchRepository: Repository<BranchEntity>,
    private readonly shopService: ShopService,
    @Inject(forwardRef(() => BranchMapper))
    private readonly branchMapper: BranchMapper,
    private readonly workingHoursService: WorkingHoursService,
    private readonly servicesService: ServiceService,
  ) {}

  async create(shopId: UUID, createBranchRequest: CreateBranchRequest) {
    const shop = await this.shopService.findById(shopId);

    const existingBranch = await this.branchRepository.findOneBy({
      phoneNumber: createBranchRequest.phoneNumber,
    });

    if (existingBranch) {
      throw new BadRequestException(
        'Branch Already Exists',
        'Branch with the same phone number already exists',
      );
    }

    const branchEntity = this.branchMapper.dtoToEntity({
      ...createBranchRequest,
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

    const branch = await this.branchRepository.save(branchEntity);

    return this.branchMapper.entityToDto(branch);
  }

  async findById(branchId: UUID, userId: UUID) {
    const query = this.buildBaseQuery(userId);

    query.where('branch.id = :branchId', { branchId });
    query.leftJoinAndSelect('branch.workingHours', 'workingHours');
    query.leftJoinAndSelect('branch.services', 'services');
    query.groupBy('shop.id, branch.id, workingHours.id, services.id');

    const { entities, raw } = await query.getRawAndEntities();

    if (!entities.length) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    return this.branchMapper.entityToDto(entities[0], raw[0]);
  }

  async update(
    shopId: UUID,
    branchId: UUID,
    updateBranchRequest: UpdateBranchRequest,
    userId: UUID,
  ) {
    await this.shopService.findById(shopId);

    const branch = await this.findById(branchId, userId);

    const { workingHours, services, removeWorkingHours, removeServices } =
      updateBranchRequest;

    // Validate and remove working hours directly from branch relationships
    branch.workingHours = this.validateAndRemoveRelations(
      removeWorkingHours,
      branch.workingHours,
      'Working Hours Not Found',
    );

    // Validate and remove services directly from branch relationships
    branch.services = this.validateAndRemoveRelations(
      removeServices,
      branch.services,
      'Services Not Found',
    );

    // Add or update new working hours
    branch.workingHours = await this.addOrUpdateRelations(
      workingHours,
      branch.workingHours,
      this.workingHoursService,
    );

    // Add or update new services
    branch.services = await this.addOrUpdateRelations(
      services,
      branch.services,
      this.servicesService,
    );

    const updatedBranch = await this.branchRepository.save(
      this.branchMapper.dtoToEntity(branch),
    );

    return this.branchMapper.entityToDto(updatedBranch);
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
    query = this.applyFilters(query, filters);
    query.limit(limit).offset(offset).addOrderBy('shop.rate', 'DESC');

    const branches = await query.getRawAndEntities();

    return branches.entities.map((branch, idx) =>
      Collection.from(this.branchMapper.entityToDto(branch, branches.raw[idx]))
        .without([
          'workingHours',
          'services',
          'latitude',
          'longitude',
          'phoneNumber',
          'countryCode',
        ])
        .fold(),
    );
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

    const currentTime = utc().format('HH:mm'); // Get current time in UTC
    const currentDay = utc().format('dddd').toUpperCase(); // Get current day in UTC
    query.setParameters({ currentTime, currentDay });

    // Add `isFavorite` column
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

    return query;
  }

  private applyFilters(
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
        { radius: RADIUS_THRESHOLD_KM },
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
