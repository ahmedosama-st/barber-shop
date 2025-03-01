import { UUID } from '@common/types/uuid.type';
import { UserDto } from '@modules/user/dto/user.dto';
import { BarberDto } from '@modules/barber/dtos/barber.dto';
import { BranchDto } from '@modules/branch/dtos/branch.dto';
import { BookingDto } from '@modules/booking/dtos/booking.dto';
import { ReviewStatusEnum } from '@modules/review/enums/review-status.enum';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';

export class ReviewDto {
  @Expose()
  id: UUID;

  @Expose()
  status: ReviewStatusEnum;

  @Expose()
  @Transform(({ value }) => (value ? parseFloat(value) : value))
  barber_rating: number;

  @Expose()
  barber_comment: string;

  @Expose()
  @Transform(({ value }) => (value ? parseFloat(value) : value))
  branch_rating: number;

  @Expose()
  branch_comment: string;

  @Expose()
  @Type(() => UserDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value)
          .take([
            'id',
            'phoneNumber',
            'email',
            'countryCode',
            'username',
            'pictureUrl',
          ])
          .fold()
      : value,
  )
  user: UserDto;

  @Transform(({ value }) =>
    value
      ? Collection.from(value).take(['id', 'name', 'rating', 'user.id']).fold()
      : value,
  )
  @Expose()
  barber: BarberDto;

  @Transform(({ value }) =>
    value
      ? Collection.from(value).take(['id', 'phoneNumber', 'countryCode']).fold()
      : value,
  )
  @Expose()
  branch: BranchDto;

  @Transform(({ value }) =>
    value ? Collection.from(value).take(['id']).fold() : value,
  )
  @Expose()
  booking: BookingDto;
}
