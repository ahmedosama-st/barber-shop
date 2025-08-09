import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { DashboardService } from '@modules/dashboard/services/dashboard.service';
import { DashboardController } from '@modules/dashboard/controllers/dashboard.controller';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BarberEntity,
      AuditEntity,
      BranchEntity,
      UserEntity,
      ReviewEntity,
    ]),
  ],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
