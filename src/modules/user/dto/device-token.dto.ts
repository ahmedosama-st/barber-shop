import { UserDto } from '@modules/user/dto/user.dto';
import { Expose, Transform, Type } from 'class-transformer';
import { Collection } from '@common/helpers/collection';
import { UUID } from '@common/types/uuid.type';

export class DeviceTokenDto {
  @Expose()
  token: string;
  @Expose()
  guestId?: UUID;
  @Expose()
  @Type(() => UserDto)
  @Transform(({ value }) =>
    value
      ? Collection.from(value).take(['email', 'phoneNumber']).fold()
      : undefined,
  )
  user?: UserDto;

  @Expose()
  id?: UUID;
}
