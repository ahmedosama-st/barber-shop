import { Body, Controller, Post } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  createBooking(
    @Body() createBookingRequest: CreateBookingRequest,
    @UserId() userId: UUID,
  ) {
    return this.bookingService.createBooking({
      ...createBookingRequest,
      userId,
    });
  }
}
