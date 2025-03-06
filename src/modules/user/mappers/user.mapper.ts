import { UserEntity } from '@modules/user/entities/user.entity';
import { UserDto } from '@modules/user/dto/user.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { PointsMapper } from '@modules/points/mappers/points.mapper';
import { PointsEntity } from '@modules/points/entities/points.entity';

export class UserMapper {
  static toEntity(dto: Partial<UserDto>): Partial<UserEntity> {
    const entity = new UserEntity();
    const userId = dto.id ?? (v4() as UUID);

    entity.id = userId;
    entity.countryCode = dto.countryCode;
    entity.isActive = dto.isActive ?? false;
    entity.phoneNumber = dto.phoneNumber;
    entity.password = dto.password;
    entity.username = dto.username;
    entity.email = dto.email;
    entity.role = dto.role;
    entity.points = dto.points
      ? (PointsMapper.toEntity(dto.points) as PointsEntity)
      : this.getDefaultPoints(userId);
    entity.resetTokenPassword = dto.resetTokenPassword;
    entity.resetTokenExpirationPassword = dto.resetTokenExpirationPassword;
    entity.deviceToken = dto.deviceToken;
    entity.pictureUrl = dto.pictureUrl;

    return entity;
  }

  private static getDefaultPoints(userId: UUID) {
    const point = new PointsEntity();

    point.id = v4() as UUID;
    point.user = { id: userId } as UserEntity;
    point.totalEarned = 0;
    point.points = 0;
    point.totalRedeemed = 0;
    point.totalWithdrawn = 0;

    return point;
  }
}
