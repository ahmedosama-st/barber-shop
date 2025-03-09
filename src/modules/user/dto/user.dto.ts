import { Roles } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';
import { Exclude, Expose, Transform, Type } from 'class-transformer';
import { PointsDto } from '@modules/points/dtos/points.dto';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { DeviceTokenDto } from '@modules/user/dto/device-token.dto';

export class UserDto {
  @Expose({ groups: ['internal', 'login'] })
  id: UUID;
  @Expose()
  email: string;
  @Expose()
  phoneNumber: string;
  @Expose()
  username: string;
  @Expose({ groups: ['login'] })
  password: string;
  @Expose()
  countryCode: string;
  @Expose({ groups: ['internal', 'login'] })
  isActive: boolean;
  @Expose({ groups: ['internal', 'login'] })
  role: Roles;

  @Expose()
  @Type(() => PointsDto)
  @Transform(({ value }: { value: PointsEntity }) => (value ? value.points : 0))
  points: PointsDto;

  @Expose({ groups: ['internal'] })
  pictureUrl: string;

  @Expose({ groups: ['internal', 'login'] })
  @Type(() => DeviceTokenDto)
  @Transform(({ value }: { value: DeviceTokenDto[] }) =>
    value ? value.map(({ token }) => token) : undefined,
  )
  deviceTokens: DeviceTokenDto[];

  @Exclude()
  resetTokenPassword: string;
  @Exclude()
  resetTokenExpirationPassword: Date;
}
