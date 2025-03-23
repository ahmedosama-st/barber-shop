import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { BookingService } from '@modules/booking/services/booking.service';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { BarberId } from '@/decorators/barber-id.decorator';
import { GetBarberBookingsRequest } from '@modules/booking/requests/get-barber-bookings.request';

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

  @Get('/remove_expired_timeslots')
  async removeExpiredTimeslots() {
    return this.timeslotService.removeExpiredTimeslots();
  }

  @Get('/user/history')
  async getOrderHistoryForUser(
    @UserId() userId: UUID,
    @Query('status') status: BookingStatusEnum = null,
    @Query('limit', ValidateLimitParameter) limit: number = 10,
    @Query('offset', ValidateOffsetParameter) offset: number = 0,
  ) {
    return this.bookingService.getOrderHistoryForUser(
      userId,
      status,
      limit,
      offset,
    );
  }

  @Get('/barber')
  async getBarberBookings(
    @BarberId() barberId: UUID,
    @Query() { status, limit, offset, from, to }: GetBarberBookingsRequest,
  ) {
    return this.bookingService.getBarberBookings(barberId, {
      status,
      from,
      to,
      limit,
      offset,
    });
  }

  @Get('/user/booking/:bookingId')
  async getBookingDetails(
    @UserId() userId: UUID,
    @Query('bookingId') bookingId: UUID,
  ) {
    return this.bookingService.getBookingDetails(userId, bookingId);
  }

  @Put('/barber/booking/:bookingId/complete')
  async markBookingAsCompleted(
    @BarberId() barberId: UUID,
    @Param('bookingId', ParseUUIDPipe) bookingId: UUID,
  ) {
    return this.bookingService.markBookingAsCompleted(barberId, bookingId);
  }
}
