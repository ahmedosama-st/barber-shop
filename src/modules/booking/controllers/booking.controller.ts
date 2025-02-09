import { Body, Controller, Post } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post()
  createBooking(@Body() createBookingRequest: CreateBookingRequest) {}
}
