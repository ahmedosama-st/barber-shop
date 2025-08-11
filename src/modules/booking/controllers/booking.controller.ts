import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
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
import { BarberId } from '@/decorators/barber-id.decorator';
import { GetBarberBookingsRequest } from '@modules/booking/requests/get-barber-bookings.request';
import { CancelBookingRequest } from '@modules/booking/requests/cancel-booking.request';
import { CalculatePriceRequest } from '@modules/booking/requests/calculate-price.request';
import { CalculatePriceResponse } from '@modules/booking/responses/calculate-price.response';

@ApiTags('Bookings')
@Controller('bookings')
export class BookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly timeslotService: TimeSlotService,
  ) {}

  @Post('/calculate-price')
  @ApiOperation({
    summary: 'Calculate detailed price breakdown before booking confirmation',
  })
  @ApiBody({
    type: CalculatePriceRequest,
    description: 'Price calculation parameters',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Price calculation successful',
    type: CalculatePriceResponse,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid promo code or insufficient points',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Services or branch not found',
  })
  async calculatePrice(
    @Body() calculatePriceRequest: CalculatePriceRequest,
    @UserId() userId: UUID,
  ): Promise<CalculatePriceResponse> {
    // If customerId is not provided but we have a logged-in user, use that
    if (!calculatePriceRequest.customerId && userId) {
      calculatePriceRequest.customerId = userId;
    }

    return this.bookingService.calculatePrice(calculatePriceRequest);
  }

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

  @Post('/:bookingId/remind')
  createReminder(
    @UserId() userId: UUID,
    @Param('bookingId', new ParseUUIDPipe()) bookingId: UUID,
  ) {
    return this.bookingService.createReminder(userId, bookingId);
  }
  @Post('/:bookingId/confirm')
  confirmBooking(
    @UserId() userId: UUID,
    @Param('bookingId', new ParseUUIDPipe()) bookingId: UUID,
  ) {
    return this.bookingService.confirmBooking(userId, bookingId);
  }

  @Patch('/:bookingId/cancel')
  async cancelBooking(
    @UserId() userId: UUID,
    @Param('bookingId', new ParseUUIDPipe()) bookingId: UUID,
    @Body() cancelBookingRequest: CancelBookingRequest,
  ) {
    return this.bookingService.cancelBooking(
      userId,
      bookingId,
      cancelBookingRequest.reason,
    );
  }

  @Get('/generate_timeslots')
  async generateTimeslots() {
    return this.timeslotService.generateTimeSlots();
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

  @Get('/barber')
  @ApiOperation({ summary: 'Get barber bookings' })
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
  @ApiQuery({
    name: 'from',
    type: String,
    format: 'date-time',
    required: false,
    description: 'Start date for the booking range',
  })
  @ApiQuery({
    name: 'to',
    type: String,
    format: 'date-time',
    required: false,
    description: 'End date for the booking range',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "Barber's bookings retrieved successfully",
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation failed or invalid query parameters',
  })
  async getBarberBookings(
    @BarberId() barberId: UUID,
    @Query('limit', ValidateLimitParameter) limit: number,
    @Query('offset', ValidateOffsetParameter) offset: number,
    @Query() { status, from, to }: GetBarberBookingsRequest,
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
  @ApiOperation({ summary: 'Get booking details for a user' })
  @ApiQuery({
    name: 'bookingId',
    type: String,
    format: 'uuid',
    required: true,
    description: 'UUID of the booking',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Booking details retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid booking ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Booking not found',
  })
  async getBookingDetails(
    @UserId() userId: UUID,
    @Param('bookingId') bookingId: UUID,
  ) {
    return this.bookingService.getBookingDetails(userId, bookingId);
  }
}
