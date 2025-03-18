import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { ServiceDto } from '@modules/service/dtos/service.dto';

type BarberBooking = {
  startTime: Date;
  endTime: Date;
  services: ServiceDto[];
  status: BookingStatusEnum;
  customer: {
    name: string;
    phoneNumber: string;
  };
  price: number;
};

export type GetBarberBookingsResponse = Record<string, BarberBooking[]>;
