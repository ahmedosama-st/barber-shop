import { Body, Controller, Get, HttpStatus, Post, Query } from '@nestjs/common';
import {
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BookingService } from '@modules/booking/services/booking.service';
import { CreateBookingRequest } from '@modules/booking/requests/create-booking.request';
import { UserId } from '@/decorators/user-id.decorator';
import { UUID } from '@common/types/uuid.type';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { ValidateLimitParameter } from '@common/pipes/valdiate-limit-parameter.validation';
import { ValidateOffsetParameter } from '@common/pipes/validate-offset-parameter.validation';
import { TimeSlotService } from '@modules/booking/services/timeslot.service';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly timeslotService: TimeSlotService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiBody({
    type: CreateBookingRequest,
    description: 'Booking creation details',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Booking created successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User history not found',
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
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
  @ApiOperation({ summary: 'Get user booking history' })
  @ApiQuery({
    name: 'status',
    enum: BookingStatusEnum,
    required: false,
    description: 'Status of the bookings to filter',
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    description: 'Number of records to fetch',
    example: 10,
  })
  @ApiQuery({
    name: 'offset',
    type: Number,
    required: false,
    description: 'Offset for pagination',
    example: 0,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User's booking history retrieved successfully",
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'User history not found',
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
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
}
