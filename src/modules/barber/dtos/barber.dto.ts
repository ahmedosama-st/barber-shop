import { UserDto } from '@modules/user/dto/user.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberWorkingHoursExclusionsDto } from '@modules/barber/dtos/barber-working-hours-exclusions.dto';
import { UUID } from '@common/types/uuid.type';

export class BarberDto {
  id: UUID;
  yearsOfExperience: number;
  rating: number;
  available: boolean;
  user: UserDto;
  specializations: BarberSpecializationDto[];
  bookings: BookingDto[];
  workingHours: WorkingHourDto[];
  workingHoursExclusions: BarberWorkingHoursExclusionsDto[];
}
