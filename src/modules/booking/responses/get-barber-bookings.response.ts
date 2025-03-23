import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { ServiceDto } from '@modules/service/dtos/service.dto';
import { UUID } from '@common/types/uuid.type';

type BarberBooking = {
  id: UUID;
  startTime: string;
  endTime: string;
  services: ServiceDto[];
  status: BookingStatusEnum;
  customer: {
    name: string;
    phoneNumber: string;
  };
  price: number;
};

export type GetBarberBookingsResponse = Record<string, BarberBooking[]>;
