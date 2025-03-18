import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberController } from '@modules/barber/controllers/barber.controller';
import { BarberService } from '@modules/barber/services/barber.service';
import { CommonModule } from '@common/common.module';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BarberEntity, TimeSlotEntity, ServiceEntity]),
    CommonModule,
    WorkingHoursModule,
  ],
  providers: [BarberService],
  controllers: [BarberController],
  exports: [BarberService],
})
export class BarberModule {}
