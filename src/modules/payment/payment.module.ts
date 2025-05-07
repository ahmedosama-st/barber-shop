import { Module } from '@nestjs/common';
import { CommonModule } from '@common/common.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { PaymentService } from '@modules/payment/services/payment.service';
import { PaymentController } from '@modules/payment/controllers/payment.controller';
import { BookingModule } from '@modules/booking/booking.module';

@Module({
  imports: [
    CommonModule,
    TypeOrmModule.forFeature([AuditEntity]),
    BookingModule,
  ],
  providers: [PaymentService],
  controllers: [PaymentController],
})
export class PaymentModule {}
