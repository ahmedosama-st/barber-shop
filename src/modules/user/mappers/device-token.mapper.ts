import { DeviceTokenDto } from '@modules/user/dto/device-token.dto';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class DeviceTokenMapper {
  static toEntity(dto: DeviceTokenDto): Partial<UserDeviceTokenEntity> {
    const entity = new UserDeviceTokenEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.token = dto.token;
    entity.user = dto.user ? ({ id: dto.user.id } as UserEntity) : undefined;
    entity.guestId = dto.user
      ? undefined
      : dto.guestId
        ? dto.guestId
        : (v4() as UUID);

    return entity;
  }
}
