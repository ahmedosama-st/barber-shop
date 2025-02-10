import { Module } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { BookingController } from '@modules/booking/controllers/booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { TimeslotMapper } from '@modules/booking/mappers/timeslot.mapper';
import { BarberModule } from '@modules/barber/barber.module';
import { BranchModule } from '@modules/branch/branch.module';
import { UserModule } from '@modules/user/user.module';
import { ShopModule } from '@modules/shop/shop.module';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ServiceModule } from '@modules/service/service.module';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { WorkingHourMapper } from '@modules/working-hours/mappers/working-hour.mapper';
import { BarberSpecializationMapper } from '@modules/barber/mappers/barber-specialization.mapper';

@Module({
  imports: [
    BarberModule,
    BranchModule,
    UserModule,
    ShopModule,
    ServiceModule,
    TypeOrmModule.forFeature([BookingEntity, TimeSlotEntity, BarberEntity]),
  ],
  providers: [
    BookingService,
    TimeSlotService,
    BookingMapper,
    TimeslotMapper,
    WorkingHourMapper,
    BarberSpecializationMapper,
    UserMapper,
    BarberMapper,
  ],
  controllers: [BookingController],
})
export class BookingModule {}
