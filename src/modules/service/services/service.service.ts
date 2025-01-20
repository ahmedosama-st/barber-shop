import { Injectable } from '@nestjs/common';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { FindManyOptions, Repository } from 'typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(ServiceEntity)
    private readonly serviceRepository: Repository<ServiceEntity>,
    private readonly serviceMapper: ServiceMapper,
  ) {}
  async findOrCreate(
    createServiceRequest: CreateServiceRequest,
  ): Promise<ServiceDto> {
    const entity = await this.serviceRepository.findOneBy({
      name: createServiceRequest.name,
    });

    if (entity) {
      return this.serviceMapper.entityToDto(entity);
    }

    return this.serviceMapper.entityToDto(
      await this.serviceRepository.save(createServiceRequest),
    );
  }

  async findBy(options: FindManyOptions): Promise<ServiceEntity[]> {
    return await this.serviceRepository.find(options);
  }
}
