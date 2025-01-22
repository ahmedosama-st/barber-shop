import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { Repository } from 'typeorm';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { ShopService } from '@modules/shop/services/shop.service';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { ServiceService } from '@modules/service/services/service.service';
import { UpdateBranchRequest } from '@modules/branch/requests/update-branch.request';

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

  async findById(branchId: UUID) {
    const branch = await this.branchRepository.findOne({
      where: { id: branchId },
      relations: ['shop', 'services', 'workingHours'],
    });

    if (!branch) {
      throw new NotFoundException(
        'Branch Not Found',
        `Branch with id ${branchId} not found`,
      );
    }

    return this.branchMapper.entityToDto(branch);
  }

  async update(
    shopId: UUID,
    branchId: UUID,
    updateBranchRequest: UpdateBranchRequest,
  ) {
    await this.shopService.findById(shopId);

    const branch = await this.findById(branchId);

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
      relations: ['shop', 'services', 'workingHours'],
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

    await this.branchRepository.save(branch);

    await this.branchRepository.delete(branchId);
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
}
