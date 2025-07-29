import { UserEntity } from '@modules/user/entities/user.entity';
import { UserDto } from '@modules/user/dto/user.dto';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { RolesEnum } from '@common/enums/roles.enum';
import { ShopEntity } from '@modules/shop/entities/shop.entity';

export class UserMapper {
  static toEntity(dto: Partial<UserDto>): Partial<UserEntity> {
    const entity = new UserEntity();
    const userId = dto.id ?? (v4() as UUID);

    entity.id = userId;
    entity.countryCode = dto.countryCode;
    entity.isActive = dto.isActive;
    entity.phoneNumber = dto.phoneNumber;
    entity.password = dto.password;
    entity.username = dto.username;
    entity.email = dto.email;
    entity.role = dto.role ?? RolesEnum.Customer;
    entity.resetTokenPassword = dto.resetTokenPassword;
    entity.resetTokenExpirationPassword = dto.resetTokenExpirationPassword;
    entity.pictureUrl = dto.pictureUrl;
    entity.referralCode = dto.referralCode;
    
    // Handle referredBy relationship properly without type casting
    if (dto.referredBy) {
      if (dto.referredBy instanceof UserEntity) {
        entity.referredBy = dto.referredBy;
      } else if (typeof dto.referredBy === 'object' && dto.referredBy.id) {
        // Create a partial UserEntity with just the ID to avoid circular dependency
        const referredByEntity = new UserEntity();
        referredByEntity.id = dto.referredBy.id;
        entity.referredBy = referredByEntity;
      }
    }

    // Handle shop relationship
    if (dto.shop) {
      if (dto.shop instanceof ShopEntity) {
        entity.shop = dto.shop;
      } else if (typeof dto.shop === 'object' && dto.shop.id) {
        // Create a partial ShopEntity with just the ID
        const shopEntity = new ShopEntity();
        shopEntity.id = dto.shop.id;
        entity.shop = shopEntity;
      }
    }
    if (dto.role !== RolesEnum.Admin) {
      entity.points = this.getDefaultPoints(userId);
      entity.deviceTokens = [];
    }

    return entity;
  }

  private static getDefaultPoints(userId: UUID) {
    const point = new PointsEntity();

    point.id = v4() as UUID;
    point.user = { id: userId } as UserEntity;
    point.points = 0;

    return point;
  }
}
