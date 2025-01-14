import { Mapper } from '@common/database/contracts/mapper';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { Injectable } from '@nestjs/common';

@Injectable()
export class WorkingHourMapper extends Mapper<
  WorkingHourEntity,
  WorkingHourDto
> {
  entityToDto(entity: WorkingHourEntity): WorkingHourDto {
    return {
      day: entity.day,
      startTime: entity.startTime,
      endTime: entity.endTime,
    };
  }

  dtoToEntity(dto: WorkingHourDto): Partial<WorkingHourEntity> {
    const entity = new WorkingHourEntity();

    entity.day = dto.day;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;

    return entity;
  }
}
