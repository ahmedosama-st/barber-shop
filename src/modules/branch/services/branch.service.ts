import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { Repository } from 'typeorm';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { PaginatedResults } from '@common/helpers/paginated-results';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { CreateBranchRequest } from '@modules/branch/requests/create-branch.request';
import { UUID } from '@common/types/uuid.type';
import { ShopService } from '@modules/shop/services/shop.service';
import { WorkingHoursService } from '@modules/working-hours/services/working-hours.service';
import { ServiceService } from '@modules/service/services/service.service';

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

  async findAll(): Promise<PaginatedResults<BranchDto>> {
    const entities = await this.branchRepository.find({
      relations: ['services', 'workingHours', 'shop'],
    });

    return PaginatedResults.from(entities.map(this.branchMapper.entityToDto));
  }

  async create(shopId: UUID, createBranchRequest: CreateBranchRequest) {
    // Check if the shop exists using ShopService
    const shop = await this.shopService.findById(shopId);
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    // Map the DTO to a BranchEntity using branchMapper
    const branchEntity = this.branchMapper.dtoToEntity({
      ...createBranchRequest,
      shop,
    });

    // Validate and persist working hours
    if (branchEntity.workingHours && branchEntity.workingHours.length > 0) {
      const validatedWorkingHours = [];
      for (const workingHour of branchEntity.workingHours) {
        // Use WorkingHourService to ensure the working hour exists or is persisted
        const persistedWorkingHour =
          await this.workingHoursService.findOrCreate(workingHour);
        validatedWorkingHours.push(persistedWorkingHour);
      }
      branchEntity.workingHours = validatedWorkingHours;
    }

    // Validate and persist services
    if (branchEntity.services && branchEntity.services.length > 0) {
      const validatedServices = [];
      for (const service of branchEntity.services) {
        // Use ServiceService to ensure the service exists or is persisted
        const persistedService =
          await this.servicesService.findOrCreate(service);
        validatedServices.push(persistedService);
      }
      branchEntity.services = validatedServices;
    }

    // Save the branch entity using BranchRepository
    const branch = await this.branchRepository.save(branchEntity);

    // Return the saved branch as a DTO
    return this.branchMapper.entityToDto(branch);
  }
}
