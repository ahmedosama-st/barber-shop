import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsDto } from '@modules/points/dtos/points.dto';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';

export class PointsMapper {
  static toEntity(dto: PointsDto): Partial<PointsEntity> {
    const entity = new PointsEntity();

    entity.user = dto.user
      ? (UserMapper.toEntity(dto.user) as UserEntity)
      : undefined;
    entity.points = dto.points ? dto.points : 0;
    entity.totalEarned = dto.totalEarned ? dto.totalEarned : 0;
    entity.totalRedeemed = dto.totalRedeemed ? dto.totalRedeemed : 0;
    entity.totalWithdrawn = dto.totalWithdrawn ? dto.totalWithdrawn : 0;

    return entity;
  }
}
