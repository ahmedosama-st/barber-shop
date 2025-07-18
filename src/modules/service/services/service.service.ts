import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { UUID } from '@common/types/uuid.type';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { plainToInstance } from 'class-transformer';
import { UpdateServiceRequest } from '@modules/service/requests/update-service.request';
import { FilterServiceRequest } from '@modules/service/requests/filter-service.request';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(ServiceEntity)
    private readonly serviceRepository: Repository<ServiceEntity>,
  ) {}

  async create(
    createServiceRequest: CreateServiceRequest,
  ): Promise<ServiceDto> {
    if (
      await this.serviceRepository.exists({
        where: { name: createServiceRequest.name },
      })
    ) {
      throw new NotFoundException(
        `Service with name '${createServiceRequest.name}' already exists`,
      );
    }

    const entity = ServiceMapper.toEntity(createServiceRequest as ServiceDto);

    const serviceEntity = await this.serviceRepository.save(entity);

    return plainToInstance(ServiceDto, serviceEntity);
  }

  async update(serviceId: UUID, updateServiceRequest: UpdateServiceRequest) {
    const serviceEntity = await this.serviceRepository.findOne({
      where: { id: serviceId },
    });

    if (!serviceEntity) {
      throw new NotFoundException('Service not found');
    }

    const updatedEntity = ServiceMapper.toEntity({
      ...plainToInstance(ServiceDto, serviceEntity),
      ...updateServiceRequest,
    });

    const updatedService = await this.serviceRepository.save(updatedEntity);

    return plainToInstance(ServiceDto, updatedService);
  }

  async delete(serviceId: UUID) {
    const serviceEntity = await this.serviceRepository.findOne({
      where: { id: serviceId },
    });

    if (!serviceEntity) {
      throw new NotFoundException('Service not found');
    }

    await this.serviceRepository.remove(serviceEntity);
    return;
  }

  async findById(serviceId: UUID) {
    const serviceEntity = await this.serviceRepository.findOne({
      where: { id: serviceId },
    });
    if (!serviceEntity) {
      throw new NotFoundException('Service not found');
    }
    return plainToInstance(ServiceDto, serviceEntity);
  }

  async findAll(filters?: FilterServiceRequest) {
    const queryBuilder = this.serviceRepository.createQueryBuilder('service');

    // Apply name filter (partial match, case-insensitive)
    if (filters?.name) {
      queryBuilder.andWhere('LOWER(service.name) LIKE LOWER(:name)', {
        name: `%${filters.name}%`,
      });
    }

    // Apply price range filters
    if (filters?.minPrice !== undefined) {
      queryBuilder.andWhere('service.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters?.maxPrice !== undefined) {
      queryBuilder.andWhere('service.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    // Apply duration range filters
    if (filters?.minDuration !== undefined) {
      queryBuilder.andWhere('service.averageDuration >= :minDuration', {
        minDuration: filters.minDuration,
      });
    }

    if (filters?.maxDuration !== undefined) {
      queryBuilder.andWhere('service.averageDuration <= :maxDuration', {
        maxDuration: filters.maxDuration,
      });
    }

    const services = await queryBuilder.getMany();
    
    // if (!services || services.length === 0) {
    //   throw new NotFoundException('No services found');
    // }
    
    return plainToInstance(ServiceDto, services, {
      excludeExtraneousValues: true,
    });
  }

  async findBy(filters: object): Promise<ServiceDto[]> {
    const services = await this.serviceRepository.find({
      where: filters,
    });
    if (!services || services.length === 0) {
      throw new NotFoundException('No services found with the given criteria');
    }
    return plainToInstance(ServiceDto, services, {
      excludeExtraneousValues: true,
    });
  }
}
