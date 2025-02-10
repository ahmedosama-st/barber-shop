import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BarberController } from '@modules/barber/controllers/barber.controller';
import { BarberService } from '@modules/barber/services/barber.service';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';
import { TimeslotMapper } from '@modules/booking/mappers/timeslot.mapper';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { ShopMapper } from '@modules/shop/mappers/shop.mapper';
import { ServiceMapper } from '@modules/service/mappers/service.mapper';

@Module({
  imports: [
    TypeOrmModule.forFeature([BarberEntity, TimeSlotEntity, ServiceEntity]),
  ],
  providers: [
    BarberService,
    BarberMapper,
    UserMapper,
    WorkingHourMapper,
    BookingMapper,
    BarberSpecializationMapper,
    ServiceMapper,
    TimeslotMapper,
    BranchMapper,
    ShopMapper,
  ],
  controllers: [BarberController],
  exports: [BarberService],
})
export class BarberModule {}
