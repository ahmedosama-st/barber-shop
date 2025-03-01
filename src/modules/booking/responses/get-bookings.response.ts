import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { TimeSlotDto } from '@modules/booking/dtos/time-slot.dto';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';

type BookingResponse = {
  id: UUID;
  totalAmount: number;
  bookingDate: Date;
  branch: Pick<BranchDto, 'id' | 'street' | 'city' | 'buildingNumber'>;
  shop: Pick<ShopDto, 'name'>;
  timeSlots: Pick<TimeSlotDto, 'id' | 'startTime' | 'endTime'>[];
};

export type GetBookingsResponse = Record<BookingStatusEnum, BookingResponse[]>;
