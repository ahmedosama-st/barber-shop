import { forwardRef, Module } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { BookingController } from '@modules/booking/controllers/booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { BarberModule } from '@modules/barber/barber.module';
import { BranchModule } from '@modules/branch/branch.module';
import { UserModule } from '@modules/user/user.module';
import { ShopModule } from '@modules/shop/shop.module';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ServiceModule } from '@modules/service/service.module';
import { BookingCompletedListener } from '@modules/booking/listeners/booking-completed.listener';
import { ReviewService } from '@modules/review/service/review.service';
import { FirebaseService } from '@common/firebase.service';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { BullModule } from '@nestjs/bullmq';
import { QUEUES } from '@common/constants';
import { BarberProcessor } from '@modules/barber/processors/barber.processor';

@Module({
  imports: [
    forwardRef(() => BarberModule),
    BranchModule,
    UserModule,
    ShopModule,
    ServiceModule,
    TypeOrmModule.forFeature([
      BookingEntity,
      ReviewEntity,
      TimeSlotEntity,
      BarberEntity,
    ]),
    BullModule.registerQueue({ name: QUEUES.barbers }),
  ],
  providers: [
    BookingService,
    TimeSlotService,
    BookingCompletedListener,
    ReviewService,
    FirebaseService,
    BarberProcessor,
  ],
  controllers: [BookingController],
  exports: [BookingService],
})
export class BookingModule {}
