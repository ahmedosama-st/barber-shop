import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsDto } from '@modules/points/dtos/points.dto';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class PointsMapper {
  static toEntity(dto: PointsDto): Partial<PointsEntity> {
    const entity = new PointsEntity();

    entity.id = dto.id ?? (v4() as UUID);
    entity.user = dto.user
      ? (UserMapper.toEntity(dto.user) as UserEntity)
      : undefined;
    entity.points = dto.points ? dto.points : 0;

    return entity;
  }
}
