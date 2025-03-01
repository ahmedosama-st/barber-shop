import { BookingDto } from '@modules/booking/dtos/booking.dto';

export class BookingCompletedEvent {
  constructor(public readonly booking: BookingDto) {}
}
