import { Mapper } from '@common/database/contracts/mapper';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { Injectable } from '@nestjs/common';
import { UUID } from '@common/types/uuid.type';
import { v4 } from 'uuid';

@Injectable()
export class WorkingHourMapper extends Mapper<
  WorkingHourEntity,
  WorkingHourDto
> {
  entityToDto(entity: WorkingHourEntity): WorkingHourDto {
    return {
      id: entity.id,
      day: entity.day,
      startTime: entity.startTime,
      endTime: entity.endTime,
    };
  }

  dtoToEntity(
    dto: WorkingHourDto,
  ): Partial<WorkingHourEntity> {
    const entity = new WorkingHourEntity();

    entity.id = dto.id ?? v4() as UUID;
    entity.day = dto.day;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;

    return entity;
  }
}
