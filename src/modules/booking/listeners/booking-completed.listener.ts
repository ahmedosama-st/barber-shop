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
    console.log('=>(booking-completed.listener.ts:14) payload', payload);

    await this.reviewService.createEmptyReview(
      payload.booking.id,
      payload.booking.user.id,
      payload.booking.barber.id,
      payload.booking.branch.id,
    );

    await this.firebaseService.sendMessage('USER_TOKEN', {
      token: 'USER_TOKEN',
      notification: {
        title: 'Booking Completed',
        body: 'Your booking has been completed successfully',
      },
    });
  }
}
