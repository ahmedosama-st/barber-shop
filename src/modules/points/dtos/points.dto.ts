import { UserDto } from '@modules/user/dto/user.dto';
import { UUID } from '@common/types/uuid.type';
import { Expose, Type } from 'class-transformer';

export class PointsDto {
  @Expose()
  id: UUID;

  @Expose()
  @Type(() => UserDto)
  user: UserDto;

  @Expose()
  points: number;
}
