import { BadRequestException, Injectable } from '@nestjs/common';
import { HandleSuccessfulPaymentRequest } from '@modules/payment/requests/handle-successful-payment.request';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { Repository } from 'typeorm';
import { BookingService } from '@modules/booking/services/booking.service';
import { AuditMapper } from '@modules/payment/mappers/audit.mapper';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(AuditEntity)
    private readonly auditRepository: Repository<AuditEntity>,
    private readonly bookingService: BookingService,
  ) {}

  async handleSuccess(
    handleSuccessfulPaymentRequest: HandleSuccessfulPaymentRequest,
  ) {
    const booking = await this.bookingService.findById(
      handleSuccessfulPaymentRequest.bookingId,
    );

    const audit = await this.auditRepository.exists({
      where: {
        booking: { id: booking.id },
        invoiceId: handleSuccessfulPaymentRequest.invoiceId,
      },
    });

    if (audit) {
      throw new BadRequestException(
        'Audit already exists, please try again later',
      );
    }

    const auditEntity = AuditMapper.toEntity({
      ...handleSuccessfulPaymentRequest,
      customerId: booking.user.id,
      barberId: booking.barber.id,
      branchId: booking.branch.id,
      amount: booking.totalAmount,
    });

    await this.auditRepository.save(auditEntity);
  }
}
