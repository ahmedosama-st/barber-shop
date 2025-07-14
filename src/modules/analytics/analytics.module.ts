import { Module } from '@nestjs/common';
import { AnalyticsController } from './controllers/analytics.controller';
import { AnalyticsService } from './services/analytics.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { CommonModule } from '@common/common.module';
import { ReviewEntity } from '@modules/review/entities/review.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BarberEntity,
      BookingEntity,
      UserEntity,
      BranchEntity,
      ShopEntity,
      ReviewEntity,
    ]),
    CommonModule,
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
