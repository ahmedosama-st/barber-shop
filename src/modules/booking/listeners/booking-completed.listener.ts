import { OnEvent } from '@nestjs/event-emitter';
import { FirebaseService } from '@common/firebase.service';
import { ReviewService } from '@modules/review/service/review.service';
import { Injectable } from '@nestjs/common';
import { BookingCompletedEvent } from '@modules/booking/events/booking-completed.event';
import { PointsService } from '@modules/points/services/points.service';
import { SettingsService } from '@modules/settings/services/settings.service';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';

@Injectable()
export class BookingCompletedListener {
  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly reviewService: ReviewService,
    private readonly pointsService: PointsService,
    private readonly settingsService: SettingsService,
  ) {}

  @OnEvent('booking.completed')
  async handleBookingCompletedEvent(payload: BookingCompletedEvent) {
    await this.reviewService.createEmptyReview(
      payload.booking.id,
      payload.booking.user.id,
      payload.booking.barber.id,
      payload.booking.branch.id,
    );

    await this.pointsService.createUserBonusPoints(
      payload.booking.id,
      payload.booking.totalAmount,
      payload.booking.user.id,
      await this.settingsService.getSettingsByKey('customerBonusPercentage'),
      PointsTransactionEnum.Earned,
    );

    await this.firebaseService.sendMessage({
      token: payload.booking.user.currentToken,
      notification: {
        title: 'Booking Completed',
        body: 'Your booking has been completed successfully',
      },
    });
  }
}
