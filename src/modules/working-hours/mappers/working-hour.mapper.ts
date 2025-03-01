import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { UUID } from '@common/types/uuid.type';
import { v4 } from 'uuid';

export class WorkingHourMapper {
  static toEntity(dto: WorkingHourDto): Partial<WorkingHourEntity> {
    const entity = new WorkingHourEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.day = dto.day;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;

    return entity;
  }
}
