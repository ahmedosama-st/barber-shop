import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { DashboardService } from '@modules/dashboard/services/dashboard.service';
import { DashboardController } from '@modules/dashboard/controllers/dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BarberEntity])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
