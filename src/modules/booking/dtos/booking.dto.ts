import { ServiceDto } from '@modules/service/dtos/service.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';

export class BookingDto {
  user: UserDto;

  barber: Omit<BarberDto, 'bookings' | 'branch'>;

  branch: Omit<
    BranchDto,
    'barbers' | 'services' | 'shop' | 'isOpen' | 'isFavorite'
  >;

  shop: Omit<ShopDto, 'branches'>;

  bookingDate: Date;

  totalAmount: number;

  totalDuration: number;

  paymentDate: Date;

  specialRequests: string | null;

  cancellationReason: string | null;

  status: BookingStatusEnum;

  isConfirmed: boolean;

  timeslots: Pick<TimeSlotDto, 'startTime' | 'endTime' | 'date'>[];

  services: ServiceDto[];
}
