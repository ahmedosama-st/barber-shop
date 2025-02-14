import { UserDto } from '@modules/user/dto/user.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberWorkingHoursExclusionsDto } from '@modules/barber/dtos/barber-working-hours-exclusions.dto';
import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';

export class BarberDto {
  id: UUID;
  yearsOfExperience: number;
  rating: number;
  available: boolean;
  user: UserDto;
  branch: Omit<BranchDto, 'barbers'>;
  specializations: BarberSpecializationDto[];
  bookings: Omit<BookingDto, 'branch' | 'barber' | 'shop'>[];
  workingHours: WorkingHourDto[];
  workingHoursExclusions: Omit<BarberWorkingHoursExclusionsDto, 'barberID'>[];
}
