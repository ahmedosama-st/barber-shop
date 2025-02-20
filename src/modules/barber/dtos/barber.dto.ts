import { UserDto } from '@modules/user/dto/user.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberWorkingHoursExclusionsDto } from '@modules/barber/dtos/barber-working-hours-exclusions.dto';
import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class BarberDto {
  @Expose()
  id: UUID;
  @Expose({ name: 'experience_years' })
  yearsOfExperience: number;
  @Expose()
  name: string;
  @Expose()
  rating: number;
  @Expose()
  available: boolean;
  @Expose()
  @Type(() => UserDto)
  user: UserDto;
  @Expose()
  @Type(() => BranchDto)
  branch: Omit<BranchDto, 'barbers'>;
  @Expose()
  @Type(() => BarberSpecializationDto)
  specializations: BarberSpecializationDto[];
  @Expose()
  @Type(() => BookingDto)
  bookings: BookingDto[];
  @Expose()
  @Type(() => WorkingHourDto)
  workingHours: WorkingHourDto[];
  @Expose()
  @Type(() => OmitType(BarberWorkingHoursExclusionsDto, ['barberID']))
  workingHoursExclusions: Omit<BarberWorkingHoursExclusionsDto, 'barberID'>[];
}
