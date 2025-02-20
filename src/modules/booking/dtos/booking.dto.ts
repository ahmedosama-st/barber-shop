import { ServiceDto } from '@modules/service/dtos/service.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

export class BookingDto {
  user: UserDto;

  @Expose()
  bookingDate: Date;

  @Expose()
  totalAmount: number;

  totalDuration: number;

  paymentDate: Date;

  specialRequests: string | null;

  cancellationReason: string | null;

  @Expose()
  status: BookingStatusEnum;

  isConfirmed: boolean;

  @Expose()
  @Type(() => BarberDto)
  @Transform(({ value }) =>
    Collection.from(value).take(['id', 'name', 'rating']).fold(),
  )
  barber: Omit<BarberDto, 'bookings' | 'branch'>;

  @Expose()
  @Type(() => BranchDto)
  @Transform(({ value }: { value: BranchEntity }) =>
    Collection.from(value)
      .take([
        'id',
        'thumbnailUrl',
        'street',
        'city',
        'postalCode',
        'buildingNumber',
      ])
      .fold(),
  )
  branch: Omit<
    BranchDto,
    'barbers' | 'services' | 'shop' | 'isOpen' | 'isFavorite'
  >;

  @Expose()
  @Type(() => ShopDto)
  @Transform(({ value }) => Collection.from(value).take(['id', 'name']).fold())
  shop: Omit<ShopDto, 'branches'>;

  @Expose()
  @Transform(({ value }: { value: TimeSlotEntity[] }) =>
    value.map((timeslot: TimeSlotEntity) =>
      Collection.from(timeslot)
        .take(['id', 'startTime', 'endTime', 'date'])
        .fold(),
    ),
  )
  @Type(() => TimeSlotDto)
  timeSlots: Pick<TimeSlotDto, 'startTime' | 'endTime' | 'date'>[];

  @Expose()
  @Transform(({ value }: { value: ServiceEntity[] }) =>
    value.map((s: ServiceEntity) =>
      Collection.from(s).without(['averageDuration']).fold(),
    ),
  )
  @Type(() => ServiceDto)
  services: Omit<ServiceDto, 'averageDuration'>[];
}
