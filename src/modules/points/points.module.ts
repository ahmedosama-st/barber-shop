import { Module } from '@nestjs/common';
import { PointsService } from '@modules/points/services/points.service';
import { PointsController } from '@modules/points/controllers/points.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { PointsSettingsEntity } from '@modules/points/entities/points-settings.entity';
import { ClaimsEntity } from '@modules/points/entities/claims.entity';
import { VoucherModule } from '@modules/voucher/voucher.module';
import { VoucherEntity } from '@modules/voucher/entities/voucher.entity';
import { VoucherService } from '@modules/voucher/services/voucher.service';

@Module({
  imports: [
    VoucherModule,
    TypeOrmModule.forFeature([
      PointsEntity,
      PointsTransactionsEntity,
      PointsSettingsEntity,
      ClaimsEntity,
      VoucherEntity,
    ]),
  ],
  providers: [PointsService, VoucherService],
  controllers: [PointsController],
  exports: [PointsService],
})
export class PointsModule {}
