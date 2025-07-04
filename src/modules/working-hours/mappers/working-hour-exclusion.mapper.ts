import { UUID } from '@common/types/uuid.type';
import { v4 } from 'uuid';
import { WorkingHourExclusionDto } from '@modules/working-hours/dtos/working-hour-exclusion.dto';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class WorkingHourExclusionMapper {
  static toEntity(dto: WorkingHourExclusionDto) {
    const entity = new WorkingHourExclusionEntity();

    if (!dto.entityId || !dto.entityType || !dto.owner) {
      throw new Error('Entity ID, type, and owner must be provided');
    }

    entity.id = dto.id ?? (v4() as UUID);
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;
    entity.entityId = dto.entityId;
    entity.entityType = dto.entityType;
    entity.owner = this.getEntityOwner(dto.owner);
    entity.from = dto.from;
    entity.to = dto.to;

    return entity;
  }

  private static getEntityOwner(owner: BarberDto | BranchDto) {
    if (owner instanceof BarberDto) {
      return BarberMapper.toEntity(owner) as BarberEntity;
    } else if (owner instanceof BranchDto) {
      return BranchMapper.toEntity(owner) as BranchEntity;
    } else {
      throw new Error('Owner must be an instance of BarberDto or BranchDto');
    }
  }
}
