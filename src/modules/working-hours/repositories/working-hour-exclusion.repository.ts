import {
  AbstractPolymorphicRepository,
  PolymorphicRepository,
} from 'typeorm-polymorphic';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';

@PolymorphicRepository(WorkingHourExclusionEntity)
export class WorkingHourExclusionRepository extends AbstractPolymorphicRepository<WorkingHourExclusionEntity> {}
