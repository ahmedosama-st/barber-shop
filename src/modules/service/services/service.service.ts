import { Injectable } from '@nestjs/common';
import { CreateServiceRequest } from '@modules/service/requests/create-service.request';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, Repository } from 'typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(ServiceEntity)
    private readonly serviceRepository: Repository<ServiceEntity>,
  ) {}
  async findOrCreate(
    createServiceRequest: CreateServiceRequest,
  ): Promise<ServiceDto> {
    const entity = await this.serviceRepository.findOneBy({
      name: createServiceRequest.name,
    });

    if (entity) {
      return plainToInstance(ServiceDto, entity);
    }

    return plainToInstance(
      ServiceDto,
      await this.serviceRepository.save(createServiceRequest),
    );
  }

  async findBy(options: FindManyOptions): Promise<ServiceDto[]> {
    const entities = await this.serviceRepository.find(options);

    return entities.map((entity) => plainToInstance(ServiceDto, entity));
  }
}
