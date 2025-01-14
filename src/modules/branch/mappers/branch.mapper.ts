import { Mapper } from '@common/database/contracts/mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { Injectable } from '@nestjs/common';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Injectable()
export class BranchMapper extends Mapper<BranchEntity, BranchDto> {
  constructor(
    private readonly workingHourMapper: WorkingHourMapper,
    private readonly serviceMapper: ServiceMapper,
  ) {
    super();
  }

  entityToDto(entity: BranchEntity): BranchDto {
    return {
      latitude: entity.latitude,
      longitude: entity.longitude,
      services:
        entity.services?.map(
          this.serviceMapper.entityToDto.bind(this.serviceMapper),
        ) ?? [],
      workingHours:
        entity.workingHours?.map(
          this.workingHourMapper.entityToDto.bind(this.workingHourMapper),
        ) ?? [],
    };
  }

  dtoToEntity(dto: BranchDto): Partial<BranchEntity> {
    const entity = new BranchEntity();

    entity.latitude = dto.latitude;
    entity.longitude = dto.longitude;
    entity.services = dto.services?.map(
      this.serviceMapper.dtoToEntity.bind(this.serviceMapper),
    );
    entity.workingHours = dto.workingHours?.map(
      this.workingHourMapper.dtoToEntity.bind(this.workingHourMapper),
    );

    return entity;
  }
}
