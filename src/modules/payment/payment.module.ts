import { Module } from '@nestjs/common';
import { CommonModule } from '@common/common.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { PaymentService } from '@modules/payment/services/payment.service';
import { PaymentController } from '@modules/payment/controllers/payment.controller';
import { BookingModule } from '@modules/booking/booking.module';
import { FailedPaymentEntity } from '@modules/payment/entities/failed-payment.entity';
import { PointsModule } from '@modules/points/points.module';
import { SettingsModule } from '@modules/settings/settings.module';
import { BookingEntity } from '../booking/entities/booking.entity';

@Module({
  imports: [
    CommonModule,
    TypeOrmModule.forFeature([AuditEntity, FailedPaymentEntity, BookingEntity]),
    BookingModule,
    PointsModule,
    SettingsModule,
  ],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
