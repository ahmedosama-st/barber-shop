import { UserDto } from '@modules/user/dto/user.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BarberWorkingHoursExclusionsDto } from '@modules/barber/dtos/barber-working-hours-exclusions.dto';
import { UUID } from '@common/types/uuid.type';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { OmitType } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';

export class BarberDto {
  @Expose()
  id: UUID;
  @Expose({ name: 'experience_years' })
  yearsOfExperience: number;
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
  @Transform(({ value, options }) => {
    console.log(value);
    return value?.map((spec) => spec);
  })
  specializations: BarberSpecializationDto[];
  @Expose()
  @Type(() => OmitType(BookingDto, ['branch', 'barber', 'shop']))
  bookings: Omit<BookingDto, 'branch' | 'barber' | 'shop'>[];
  @Expose()
  @Type(() => WorkingHourDto)
  workingHours: WorkingHourDto[];
  @Expose()
  @Type(() => OmitType(BarberWorkingHoursExclusionsDto, ['barberID']))
  workingHoursExclusions: Omit<BarberWorkingHoursExclusionsDto, 'barberID'>[];
}
