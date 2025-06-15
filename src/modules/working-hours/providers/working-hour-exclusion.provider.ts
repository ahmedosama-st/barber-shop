import { DataSource } from 'typeorm';
import { AbstractPolymorphicRepository } from 'typeorm-polymorphic';
import { WorkingHourExclusionRepository } from '@modules/working-hours/repositories/working-hour-exclusion.repository';
import { Provider } from '@nestjs/common';

export const workingHourExclusionProvider: Provider = {
  provide: WorkingHourExclusionRepository,
  useFactory: (dataSource: DataSource) =>
    AbstractPolymorphicRepository.createRepository(
      dataSource,
      WorkingHourExclusionRepository,
    ),
  inject: [DataSource],
};
