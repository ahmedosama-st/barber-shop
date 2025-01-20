import { Module } from '@nestjs/common';
import { WorkingHoursService } from './services/working-hours.service';
import { WorkingHoursController } from './controllers/working-hours.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';

@Module({
  imports: [TypeOrmModule.forFeature([WorkingHourEntity])],
  providers: [WorkingHoursService, WorkingHourMapper],
  controllers: [WorkingHoursController],
  exports: [WorkingHourMapper, WorkingHoursService],
})
export class WorkingHoursModule {}
