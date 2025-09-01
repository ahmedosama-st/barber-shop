import { UUID } from '@common/types/uuid.type';
import { UserDto } from '@modules/user/dto/user.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';
import { ApiProperty } from '@nestjs/swagger';

export class GetBarbersResponse {
  @ApiProperty({
    description: 'Barber unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Expose()
  id: UUID;

  @ApiProperty({
    description: 'Years of experience as a barber',
    example: 5,
  })
  @Expose()
  yearsOfExperience: number;

  @ApiProperty({
    description: 'Average rating of the barber',
    example: 4.7,
  })
  @Expose()
  rating: number;

  @ApiProperty({
    description: 'Current availability status',
    example: true,
  })
  @Expose()
  available: boolean;
  @ApiProperty({
    description: 'Barber user information',
    example: {
      email: 'barber@example.com',
      phoneNumber: '552121221',
      username: 'أحمد محمد',
      countryCode: '+966',
    },
  })
  @Expose()
  @Type(() => UserDto)
  @Transform(({ value }: { value: UserDto }) => {
    return {
      email: value.email,
      phoneNumber: value.phoneNumber,
      username: value.username,
      countryCode: value.countryCode,
    };
  })
  user: Pick<UserDto, 'email' | 'phoneNumber' | 'username' | 'countryCode'>;

  @ApiProperty({
    description: 'Branch information where the barber works',
    example: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      street: 'شارع الملك فهد',
      city: 'الرياض',
      thumbnailUrl: 'https://example.com/branch.jpg',
      rating: 4.5,
    },
  })
  @Expose()
  @Type(() => BranchDto)
  @Transform(({ value }) => ({
    id: value.id,
    street: value.street,
    city: value.city,
    thumbnailUrl: value.thumbnailUrl,
    rating: value.rating,
  }))
  branch: Pick<BranchDto, 'id' | 'street' | 'city' | 'thumbnailUrl' | 'rating'>;

  @ApiProperty({
    description: 'Barber specializations and services',
    example: [
      {
        yearsOfExperience: 3,
        service: { name: 'قص شعر كلاسيكي' },
        priceOverride: 50,
      },
    ],
  })
  @Expose()
  @Type(() => BarberSpecializationDto)
  @Transform(({ value }: { value: BarberSpecializationDto[] }) => {
    return value.map((specialization) => ({
      yearsOfExperience: specialization.yearsOfExperience,
      service: {
        name: specialization.service.name,
      },
      priceOverride: specialization.priceOverride,
    }));
  })
  specializations: BarberSpecializationDto[];

  @ApiProperty({
    description: 'Barber working hours schedule',
    example: [
      {
        day: 'SUNDAY',
        startTime: '09:00',
        endTime: '18:00',
      },
    ],
  })
  @Expose()
  @Type(() => WorkingHourDto)
  @Transform(({ value }) =>
    value.map((wh: WorkingHourDto) => ({
      day: wh.day,
      startTime: wh.startTime,
      endTime: wh.endTime,
    })),
  )
  workingHours: WorkingHourDto[];
}
