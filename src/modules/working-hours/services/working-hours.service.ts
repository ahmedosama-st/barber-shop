import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { EntityManager, Repository } from 'typeorm';
import { CreateWorkingHourRequest } from '@modules/working-hours/requests/create-working-hour.request';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { plainToInstance } from 'class-transformer';
import { UUID } from '@common/types/uuid.type';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { LoggerService } from '@common/logger.service';
import { CreateWorkingHoursExclusionRequest } from '@modules/branch/requests/create-working-hours-exclusion.request';
import { WorkingHourExclusionMapper } from '@modules/working-hours/mappers/working-hour-exclusion.mapper';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';
import { WorkingHourExclusionDto } from '../dtos/working-hour-exclusion.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';

@Injectable()
export class WorkingHoursService {
  constructor(
    @InjectRepository(WorkingHourEntity)
    private readonly workingHourRepository: Repository<WorkingHourEntity>,
    private readonly entityManager: EntityManager,
    private readonly loggerService: LoggerService,
    private readonly exclusionRepository: WorkingHourExclusionRepository,
  ) {}

  async createWorkingHourExclusion(
    createWorkingHoursExclusionRequest: CreateWorkingHoursExclusionRequest,
  ) {
    const entity = await this.entityManager
      .getRepository(createWorkingHoursExclusionRequest.entityType)
      .findOne({ where: { id: createWorkingHoursExclusionRequest.entityId } });

    if (!entity) {
      throw new NotFoundException(
        `${createWorkingHoursExclusionRequest.entityType} with ID ${createWorkingHoursExclusionRequest.entityId} not found`,
      );
    }

    const exclusion = WorkingHourExclusionMapper.toEntity({
      ...createWorkingHoursExclusionRequest,
      owner:
        createWorkingHoursExclusionRequest.entityType === 'BranchEntity'
          ? plainToInstance(BranchDto, entity)
          : plainToInstance(BarberDto, entity),
    } as WorkingHourExclusionDto);

    const existingExclusion = await this.exclusionRepository.findOne({
      where: createWorkingHoursExclusionRequest,
    });

    if (existingExclusion) {
      throw new ConflictException(
        'Exclusion Already Exists',
        'Working hours exclusion for the specified period already exists',
      );
    }

    await this.exclusionRepository.save(exclusion);

    return plainToInstance(WorkingHourExclusionDto, exclusion, {
      excludeExtraneousValues: true,
    });
  }

  async create(
    createWorkingHourRequest: CreateWorkingHourRequest,
  ): Promise<WorkingHourDto> {
    if (await this.exists(createWorkingHourRequest)) {
      this.loggerService.warn('Working hour already exists', {
        day: createWorkingHourRequest.day,
        startTime: createWorkingHourRequest.startTime,
        endTime: createWorkingHourRequest.endTime,
      });

      throw new ConflictException(
        `Working hour for ${createWorkingHourRequest.day}, ${createWorkingHourRequest.startTime}, ${createWorkingHourRequest.endTime} already exists`,
      );
    }

    const entity = WorkingHourMapper.toEntity(createWorkingHourRequest as any);

    const workingHourEntity = await this.workingHourRepository.save(entity);

    return plainToInstance(WorkingHourDto, workingHourEntity, {
      excludeExtraneousValues: true,
    });
  }

  async delete(workingHourId: UUID): Promise<void> {
    const workingHourEntity = await this.workingHourRepository.findOne({
      where: { id: workingHourId },
    });

    if (!workingHourEntity) {
      throw new NotFoundException('Working hour not found');
    }

    await this.workingHourRepository.remove(workingHourEntity);
    return;
  }

  async findById(workingHourId: UUID): Promise<WorkingHourDto> {
    const workingHourEntity = await this.workingHourRepository.findOne({
      where: { id: workingHourId },
    });

    if (!workingHourEntity) {
      throw new NotFoundException('Working hour not found');
    }

    return plainToInstance(WorkingHourDto, workingHourEntity, {
      excludeExtraneousValues: true,
    });
  }

  async findAll(): Promise<WorkingHourDto[]> {
    const workingHours = await this.workingHourRepository.find();

    if (!workingHours || workingHours.length === 0) {
      throw new NotFoundException('No working hours found');
    }

    return plainToInstance(WorkingHourDto, workingHours, {
      excludeExtraneousValues: true,
    });
  }

  async findBy(filters: object): Promise<WorkingHourDto[]> {
    const workingHours = await this.workingHourRepository.find({
      where: filters,
    });

    if (!workingHours || workingHours.length === 0) {
      throw new NotFoundException(
        'No working hours found for the given filters',
      );
    }

    return plainToInstance(WorkingHourDto, workingHours, {
      excludeExtraneousValues: true,
    });
  }

  private async exists(
    createWorkingHourRequest: CreateWorkingHourRequest,
  ): Promise<boolean> {
    const { day, startTime, endTime } = createWorkingHourRequest;

    return await this.workingHourRepository.exists({
      where: { day, startTime, endTime },
    });
  }
}
