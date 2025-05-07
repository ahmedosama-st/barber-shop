import { Module } from '@nestjs/common';
import { StatisticsController } from './controllers/statistics.controller';
import { StatisticsService } from './services/statistics.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopEntity } from '@modules/shop/entities/shop.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BarberEntity,
      BookingEntity,
      UserEntity,
      BranchEntity,
      ShopEntity,
    ]),
  ],
  controllers: [StatisticsController],
  providers: [StatisticsService],
})
export class StatisticsModule {}
