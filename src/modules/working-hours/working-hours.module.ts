import { Module } from '@nestjs/common';
import { WorkingHoursService } from './services/working-hours.service';
import { WorkingHoursController } from './controllers/working-hours.controller';

@Module({
  providers: [WorkingHoursService],
  controllers: [WorkingHoursController],
})
export class WorkingHoursModule {}
