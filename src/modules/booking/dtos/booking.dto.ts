import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { Collection } from '@common/helpers/collection';
import { UUID } from '@common/types/uuid.type';
import dayjs from 'dayjs';
import { formatDuration } from '@common/helpers/helper-fns'; // ES 2015
import { PriceSnapshotDto } from '@modules/booking/dtos/price-snapshot.dto';

export class BookingDto {
  @ApiProperty({
    description: 'Unique identifier for the booking',
    format: 'uuid',
    example: '81ad72a7-e091-4fae-be1f-842d8cf9c3ef',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description: 'Details of the user associated with the booking',
    type: UserDto,
  })
  @Expose()
  @Type(() => UserDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value)
          .take(['id', 'phoneNumber', 'email', 'currentToken'])
          .fold()
      : value,
  )
  user: UserDto;

  @ApiProperty({
    description: 'The date of the booking',
    type: String,
    format: 'date',
    example: '2023-12-15',
  })
  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  bookingDate: Date;

  @ApiProperty({
    description: 'The total amount for the booking',
    type: Number,
    example: 120.5,
  })
  @Expose()
  @Transform(({ value }) => Number(value) || 0)
  totalAmount: number;

  @ApiProperty({
    description:
      'The total duration of the services booked, formatted as hours and minutes',
    type: String,
    example: '1 hour 30 minutes',
  })
  @Expose()
  @Transform(({ obj }) =>
    obj.services && obj.services.length
      ? formatDuration(
          obj.services.reduce((acc, s) => s.averageDuration + acc, 0),
        )
      : 0,
  )
  totalDuration: string;

  @ApiProperty({
    description: 'The date and time of payment (if applicable)',
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2023-12-15T14:30:00.000Z',
  })
  @Expose()
  paymentDate: Date;

  @ApiProperty({
    description: 'Any special requests made by the user for this booking',
    type: String,
    nullable: true,
    example: 'Please use only organic products.',
  })
  @Expose()
  specialRequests: string | undefined;

  @ApiProperty({
    description: 'Reason for the cancellation of the booking (if applicable)',
    type: String,
    nullable: true,
    example: 'The barber was not available at the requested time.',
  })
  @Expose()
  cancellationReason: string | undefined;

  @ApiProperty({
    description: 'The current status of the booking',
    enum: BookingStatusEnum,
    example: BookingStatusEnum.Confirmed,
  })
  @Expose()
  status: BookingStatusEnum;

  @ApiProperty({
    description: 'Details of the barber assigned to the booking',
    type: BarberDto,
  })
  @Expose()
  @Type(() => BarberDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value).take(['name', 'id', 'rating']).fold()
      : value,
  )
  barber: Omit<BarberDto, 'bookings' | 'branch'>;

  @ApiProperty({
    description: 'Details about the branch where the booking is scheduled',
    type: BranchDto,
  })
  @Expose()
  @Type(() => BranchDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value)
          .take([
            'id',
            'thumbnailUrl',
            'street',
            'city',
            'postalCode',
            'buildingNumber',
          ])
          .fold()
      : value,
  )
  branch: Omit<
    BranchDto,
    'barbers' | 'services' | 'shop' | 'isOpen' | 'isFavorite'
  >;

  @ApiProperty({
    description: 'Details about the shop associated with the booking',
    type: ShopDto,
  })
  @Expose()
  @Type(() => ShopDto)
  @Transform(({ value }) =>
    value ? Collection.from(value).take(['id', 'name']).fold() : value,
  )
  shop: Omit<ShopDto, 'branches'>;

  @ApiProperty({
    description: 'Time slots associated with the booking',
    type: [TimeSlotDto],
  })
  @Expose()
  @Transform(({ value }) =>
    value && value.length
      ? value.map((ts) => Collection.from(ts).without(['date']).fold())
      : null,
  )
  @Type(() => TimeSlotDto)
  timeSlots: TimeSlotDto[];

  @ApiProperty({
    description: 'Services booked for this appointment',
    type: [ServiceDto],
  })
  @Expose()
  @Transform(({ value }) =>
    value
      ? value.map((s) => Collection.from(s).without(['averageDuration']).fold())
      : value,
  )
  @Type(() => ServiceDto)
  services: Omit<ServiceDto, 'averageDuration'>[];

  isConfirmed: boolean;
  
  @ApiProperty({
    description: 'Price calculation snapshot with detailed breakdown',
    type: PriceSnapshotDto,
    required: false,
  })
  @Expose()
  @Type(() => PriceSnapshotDto)
  priceSnapshot?: PriceSnapshotDto;
}
