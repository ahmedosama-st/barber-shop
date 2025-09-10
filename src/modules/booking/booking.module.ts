import { forwardRef, Module } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { BookingController } from '@modules/booking/controllers/booking.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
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
import { PointsModule } from '@modules/points/points.module';
import { PointsService } from '@modules/points/services/points.service';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsSettingsEntity } from '@modules/points/entities/points-settings.entity';
import { ClaimsEntity } from '@modules/points/entities/claims.entity';
import { BookingProcessor } from '@modules/booking/processors/booking.processor';
import { WorkingHoursModule } from '@modules/working-hours/working-hours.module';
import { BarberAvailabilityProcessor } from '@modules/barber/processors/barber-availability.processor';
import { BarberPointsProcessor } from '@modules/barber/processors/barber-points.processor';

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
      BarberEntity,
      PointsEntity,
      PointsTransactionsEntity,
      PointsSettingsEntity,
      ClaimsEntity,
    ]),
    BullModule.registerQueue({ name: QUEUES.bookings }),
    BullModule.registerQueue({ name: QUEUES.barbers }),
    PointsModule,
    WorkingHoursModule,
  ],
  providers: [
    BookingService,
    BookingCompletedListener,
    PointsService,
    ReviewService,
    FirebaseService,
    BarberAvailabilityProcessor,
    BarberPointsProcessor,
    BookingProcessor,
  ],
  controllers: [BookingController],
  exports: [BookingService],
})
export class BookingModule {}
