import { Body, Controller, Get, Post } from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';

@Controller('bookings')
export class BookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly timeslotService: TimeSlotService,
  ) {}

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

  @Get('/generate_timeslots')
  async generateTimeslots() {
    return this.timeslotService.generateTimeSlots();
  }
}
