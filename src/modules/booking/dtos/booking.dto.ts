import { ServiceDto } from '@modules/service/dtos/service.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UUID } from '@common/types/uuid.type';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration'; // ES 2015
dayjs.extend(duration);

export class BookingDto {
  @Expose()
  id: UUID;

  @Expose()
  @Type(() => UserDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value)
          .take(['id', 'phoneNumber', 'email', 'deviceTokens'])
          .fold()
      : value,
  )
  user: UserDto;

  @Expose()
  @Transform(({ value }) => dayjs(value).format('YYYY-MM-DD'))
  bookingDate: Date;

  @Expose()
  @Transform(({ value }) => Number(value) || 0)
  totalAmount: number;

  @Expose()
  @Transform(({ obj }) => {
    const totalMinutes =
      obj.services?.reduce((total: number, service: ServiceEntity) => {
        return total + (service.averageDuration || 0);
      }, 0) || 0;

    const duration = dayjs.duration(totalMinutes, 'minutes');

    const hours = duration.hours();
    const minutes = duration.minutes();

    if (hours > 0 && minutes > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minute${minutes > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
      return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
  })
  totalDuration: string;
  @Expose()
  paymentDate: Date;

  @Expose()
  specialRequests: string | undefined;

  @Expose()
  cancellationReason: string | undefined;

  @Expose()
  status: BookingStatusEnum;

  isConfirmed: boolean;

  @Expose()
  @Type(() => BarberDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value).take(['id', 'name', 'rating']).fold()
      : value,
  )
  barber: Omit<BarberDto, 'bookings' | 'branch'>;

  @Expose()
  @Type(() => BranchDto)
  @Transform(({ value }: { value: BranchEntity }) =>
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

  @Expose()
  @Type(() => ShopDto)
  @Transform(({ value }) =>
    value ? Collection.from(value).take(['id', 'name']).fold() : value,
  )
  shop: Omit<ShopDto, 'branches'>;

  @Expose()
  @Transform(({ value }: { value: TimeSlotEntity[] }) =>
    value
      ? value.map((timeslot: TimeSlotEntity) =>
          Collection.from(timeslot)
            .take(['id', 'startTime', 'endTime', 'date'])
            .fold(),
        )
      : value,
  )
  @Type(() => TimeSlotDto)
  @Transform(({ value }) =>
    value.length
      ? value.map((ts) => Collection.from(ts).without(['date']).fold())
      : null,
  )
  timeSlots: TimeSlotDto[];

  @Expose()
  @Transform(({ value }: { value: ServiceEntity[] }) =>
    value
      ? value.map((s: ServiceEntity) =>
          Collection.from(s).without(['averageDuration']).fold(),
        )
      : value,
  )
  @Type(() => ServiceDto)
  services: Omit<ServiceDto, 'averageDuration'>[];
}
