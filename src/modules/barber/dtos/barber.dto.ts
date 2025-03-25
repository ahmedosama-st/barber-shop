import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Transform, Type } from 'class-transformer';
import { UUID } from '@common/types/uuid.type';
import { UserDto } from '@modules/user/dto/user.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { BarberWorkingHoursExclusionsDto } from '@modules/barber/dtos/barber-working-hours-exclusions.dto';
import { Collection } from '@common/helpers/collection';

export class BarberDto {
  @Expose()
  @ApiProperty({
    description: 'Unique identifier for the barber',
    type: String,
    format: 'uuid',
  })
  id: UUID;

  @Expose({ name: 'experience_years' })
  @Transform(({ value }) => parseInt(value))
  @ApiProperty({
    description: 'The years of experience of the barber',
    example: 5,
  })
  yearsOfExperience: number;

  @Expose()
  @ApiProperty({
    description: 'Name of the barber',
    example: 'John Doe',
  })
  name: string;

  @Expose()
  @Transform(({ value }) => parseFloat(value))
  @ApiProperty({
    description: 'Average rating of the barber',
    example: 4.7,
  })
  rating: number;

  @Expose()
  @ApiProperty({
    description: 'Availability status of the barber',
    example: true,
  })
  available: boolean;

  @Expose()
  @Type(() => UserDto)
  @ApiProperty({
    description: 'Associated user details',
    type: UserDto,
  })
  user: UserDto;

  @Expose()
  @Type(() => BranchDto)
  @Transform(({ value }) =>
    value ? Collection.from(value).without(['barbers']).fold() : null,
  )
  @ApiProperty({
    description: 'Branch associated with the barber',
    type: BranchDto,
    nullable: true,
  })
  branch: Omit<BranchDto, 'barbers'>;

  @Expose()
  @Type(() => BarberSpecializationDto)
  @ApiProperty({
    description: 'List of barber specializations',
    type: [BarberSpecializationDto],
  })
  specializations: BarberSpecializationDto[];

  @Expose()
  @Type(() => BookingDto)
  @ApiProperty({
    description: 'List of barber bookings',
    type: [BookingDto],
  })
  bookings: BookingDto[];

  @Expose()
  @Type(() => WorkingHourDto)
  @ApiProperty({
    description: 'Working hours of the barber',
    type: [WorkingHourDto],
  })
  workingHours: WorkingHourDto[];

  @Expose()
  @Type(() => OmitType(BarberWorkingHoursExclusionsDto, ['barberID']))
  @ApiProperty({
    description: 'Exclusions in the working hours of the barber',
    type: [OmitType(BarberWorkingHoursExclusionsDto, ['barberID'])],
  })
  workingHoursExclusions: Omit<BarberWorkingHoursExclusionsDto, 'barberID'>[];
}
