import { ConflictException, Injectable } from '@nestjs/common';
import { HandleSuccessfulPaymentRequest } from '@modules/payment/requests/handle-successful-payment.request';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { In, Repository } from 'typeorm';
import { BookingService } from '@modules/booking/services/booking.service';
import { AuditMapper } from '@modules/payment/mappers/audit.mapper';
import { plainToInstance } from 'class-transformer';
import { AuditDto } from '@modules/payment/dtos/audit.dto';
import { HandleFailedPaymentRequest } from '@modules/payment/requests/handle-failed-payment.request';
import { FailedPaymentMapper } from '@modules/payment/mappers/failed-payment.mapper';
import { UUID } from '@common/types/uuid.type';
import { FailedPaymentEntity } from '@modules/payment/entities/failed-payment.entity';
import { PointsService } from '@modules/points/services/points.service';
import { SettingsService } from '@modules/settings/services/settings.service';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { LoggerService } from '@modules/common/logger.service';
import { BookingEntity } from '@/modules/booking/entities/booking.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(AuditEntity)
    private readonly auditRepository: Repository<AuditEntity>,
    @InjectRepository(BookingEntity)
    private readonly bookingRepository: Repository<BookingEntity>,
    @InjectRepository(FailedPaymentEntity)
    private readonly failedPaymentRepository: Repository<FailedPaymentEntity>,
    private readonly bookingService: BookingService,
    private readonly pointsService: PointsService,
    private readonly settingsService: SettingsService,
    private readonly logger: LoggerService,
  ) {}

  async handleSuccess(
    handleSuccessfulPaymentRequest: HandleSuccessfulPaymentRequest,
  ) {
    const booking = await this.bookingService.findById(
      handleSuccessfulPaymentRequest.bookingId,
    );

    const audit = await this.auditRepository.exists({
      where: [
        { booking: { id: booking.id } },
        { invoiceId: handleSuccessfulPaymentRequest.invoiceId },
        {
          booking: { id: booking.id },
          invoiceId: handleSuccessfulPaymentRequest.invoiceId,
        },
      ],
    });

    if (audit) {
      throw new ConflictException(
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

    console.log('=>(payment.service.ts:48) auditEntity', auditEntity);

    await this.auditRepository.save(auditEntity);

    // Check if this is the user's first purchase and award referral bonus
    await this.handleReferralBonus(booking);
  }

  async getAudits() {
    const audits = await this.auditRepository.find({
      relations: {
        booking: true,
        barber: true,
        branch: true,
        customer: true,
      },
      select: {
        booking: {
          id: true,
        },
        customer: {
          id: true,
        },
        branch: {
          id: true,
        },
        barber: {
          id: true,
        },
      },
    });

    return plainToInstance(AuditDto, audits, {
      excludeExtraneousValues: true,
    });
  }

  async handleFailure(
    userId: UUID,
    failedPaymentRequest: HandleFailedPaymentRequest,
  ) {
    const paymentExists = await this.failedPaymentRepository.exists({
      where: {
        user: { id: userId },
        errorCode: failedPaymentRequest.errorCode,
        invoiceId: failedPaymentRequest.invoiceId,
      },
    });

    if (paymentExists) {
      return;
    }

    const payment = FailedPaymentMapper.toEntity({
      ...failedPaymentRequest,
      userId,
    });

    await this.failedPaymentRepository.save(payment);
  }

  private async handleReferralBonus(booking: BookingDto) {
    // Check if this is the user's first completed purchase
    const previousAudits = await this.bookingRepository.count({
      where: {
        user: { id: booking.user.id },
        status: In(['completed', 'confirmed']),
      },
    });

    // If this is not the first purchase, no referral bonus
    if (previousAudits > 1) {
      return;
    }

    // Check if user was referred by someone
    if (!booking.user.referredBy) {
      return;
    }

    // Get referral bonus settings
    const referralBonusPercentage = await this.settingsService.getSettingsByKey(
      'referralBonusPercentage',
    );
    const pointsToMoneyConversionRate =
      await this.settingsService.getSettingsByKey(
        'pointsToMoneyConversionRate',
      );

    if (!referralBonusPercentage || !pointsToMoneyConversionRate) {
      const missingSettings = [];
      if (!referralBonusPercentage) {
        missingSettings.push('referralBonusPercentage');
      }
      if (!pointsToMoneyConversionRate) {
        missingSettings.push('pointsToMoneyConversionRate');
      }

      this.logger.warn(
        `Referral bonus calculation skipped due to missing settings: ${missingSettings.join(', ')}. ` +
          `User ID: ${booking.user.id}, Booking ID: ${booking.id}, Referred by: ${booking.user.referredBy.id}`,
      );
      return;
    }

    // Calculate bonus points
    const bonusAmount = booking.totalAmount * referralBonusPercentage;
    const bonusPoints = bonusAmount / pointsToMoneyConversionRate;

    // Award bonus points to the referring user
    await this.pointsService.createUserBonusPoints(
      booking.id,
      bonusPoints,
      booking.user.referredBy.id,
      1, // 100% of calculated bonus
      PointsTransactionEnum.ReferralBonus,
    );
  }
}
