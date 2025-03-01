import { Module } from '@nestjs/common';
import { ReviewService } from '@modules/review/service/review.service';
import { ReviewController } from '@modules/review/controllers/review.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { BarberModule } from '@modules/barber/barber.module';
import { BranchModule } from '@modules/branch/branch.module';
import { BookingModule } from '@modules/booking/booking.module';
import { UserModule } from '@modules/user/user.module';
import { ShopModule } from '@modules/shop/shop.module';
import { ReviewCreatedListener } from '@modules/review/listeners/review-created.listener';
import { PointsModule } from '@modules/points/points.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReviewEntity]),
    BarberModule,
    BranchModule,
    BookingModule,
    UserModule,
    ShopModule,
    PointsModule,
  ],
  providers: [ReviewService, ReviewCreatedListener],
  controllers: [ReviewController],
})
export class ReviewModule {}
