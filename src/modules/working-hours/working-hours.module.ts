import { Module } from '@nestjs/common';
import { WorkingHoursService } from './services/working-hours.service';
import { WorkingHoursController } from './controllers/working-hours.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';
import { workingHourExclusionProvider } from '@modules/working-hours/providers/working-hour-exclusion.provider';

@Module({
  imports: [
    TypeOrmModule.forFeature([WorkingHourEntity, WorkingHourExclusionEntity]),
  ],
  providers: [WorkingHoursService, workingHourExclusionProvider],
  controllers: [WorkingHoursController],
  exports: [WorkingHoursService, workingHourExclusionProvider],
})
export class WorkingHoursModule {}
