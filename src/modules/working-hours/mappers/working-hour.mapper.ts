import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { UUID } from '@common/types/uuid.type';
import { v4 } from 'uuid';

export class WorkingHourMapper {
  static entityToDto(entity: WorkingHourEntity): WorkingHourDto {
    return {
      id: entity.id,
      day: entity.day,
      startTime: entity.startTime,
      endTime: entity.endTime,
      from: entity.from,
      to: entity.to,
    };
  }

  static dtoToEntity(dto: WorkingHourDto): Partial<WorkingHourEntity> {
    const entity = new WorkingHourEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.day = dto.day;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;

    return entity;
  }
}
