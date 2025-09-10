import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberController } from '@modules/barber/controllers/barber.controller';
import { BarberService } from '@modules/barber/services/barber.service';
import { CommonModule } from '@common/common.module';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';
import { BookingModule } from '@modules/booking/booking.module';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { AnalyticsModule } from '@modules/analytics/analytics.module';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BarberAvailabilityProcessor } from '@modules/barber/processors/barber-availability.processor';
import { BarberPointsProcessor } from '@modules/barber/processors/barber-points.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: QUEUES.barbers }),
    TypeOrmModule.forFeature([
      BarberEntity,
      ServiceEntity,
      BookingEntity,
      BranchEntity,
      BarberSpecializationEntity,
    ]),
    CommonModule,
    WorkingHoursModule,
    forwardRef(() => BookingModule),
    AnalyticsModule,
  ],
  providers: [
    BarberService,
    BarberAvailabilityProcessor,
    BarberPointsProcessor,
  ],
  controllers: [BarberController],
  exports: [BarberService],
})
export class BarberModule {}
