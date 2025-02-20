import { Module } from '@nestjs/common';
import { WorkingHoursService } from './services/working-hours.service';
import { WorkingHoursController } from './controllers/working-hours.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WorkingHourEntity])],
  providers: [WorkingHoursService],
  controllers: [WorkingHoursController],
  exports: [WorkingHoursService],
})
export class WorkingHoursModule {}
