import { Mapper } from '@common/database/contracts/mapper';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { Injectable } from '@nestjs/common';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';
import { ServiceEntity } from '@modules/service/entities/service.entity';

@Injectable()
export class BarberSpecializationMapper extends Mapper<
  BarberSpecializationEntity,
  BarberSpecializationDto
> {
  constructor(private readonly serviceMapper: ServiceMapper) {
    super();
  }

  entityToDto(entity: BarberSpecializationEntity): BarberSpecializationDto {
    return {
      service: this.serviceMapper.entityToDto(entity.service),
      yearsOfExperience: entity.yearsOfExperience,
    };
  }
  dtoToEntity(
    dto: BarberSpecializationDto,
  ): Partial<BarberSpecializationEntity> {
    const entity = new BarberSpecializationEntity();

    entity.service = this.serviceMapper.dtoToEntity(
      dto.service,
    ) as ServiceEntity;
    entity.yearsOfExperience = dto.yearsOfExperience;

    return entity;
  }
}
