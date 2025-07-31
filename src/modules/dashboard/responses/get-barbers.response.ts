import { UUID } from '@common/types/uuid.type';
import { UserDto } from '@modules/user/dto/user.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { BarberSpecializationDto } from '@modules/barber/dtos/barber-specialization.dto';
import { WorkingHourDto } from '@modules/working-hours/dtos/working-hour.dto';

export class GetBarbersResponse {
  @Expose()
  id: UUID;
  @Expose()
  yearsOfExperience: number;
  @Expose()
  rating: number;
  @Expose()
  available: boolean;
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
