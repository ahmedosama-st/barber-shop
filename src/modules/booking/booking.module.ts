import { Module } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { BookingController } from '@modules/booking/controllers/booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { BarberEntity } from '@modules/barber/entities/barber.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([BookingEntity, TimeSlotEntity, BarberEntity]),
  ],
  providers: [BookingService, TimeSlotService],
  controllers: [BookingController],
})
export class BookingModule {}
