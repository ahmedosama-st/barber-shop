import { OnEvent } from '@nestjs/event-emitter';
import { FirebaseService } from '@common/firebase.service';
import { ReviewService } from '@modules/review/service/review.service';
import { Injectable } from '@nestjs/common';
import { BookingCompletedEvent } from '@modules/booking/events/booking-completed.event';

@Injectable()
export class BookingCompletedListener {
  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly reviewService: ReviewService,
  ) {}

  @OnEvent('booking.completed')
  async handleBookingCompletedEvent(payload: BookingCompletedEvent) {
    await this.reviewService.createEmptyReview(
      payload.booking.id,
      payload.booking.user.id,
      payload.booking.barber.id,
      payload.booking.branch.id,
    );

    for (const deviceToken of payload.booking.user.deviceTokens) {
      await this.firebaseService.sendMessage(deviceToken.token, {
        token: deviceToken.token,
        notification: {
          title: 'Booking Completed',
          body: 'Your booking has been completed successfully',
        },
      });
    }
  }
}
