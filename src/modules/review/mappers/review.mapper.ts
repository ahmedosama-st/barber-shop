import { ReviewDto } from '@modules/review/dtos/review.dto';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { UserMapper } from '@modules/user/mappers/user.mapper';
import { BarberMapper } from '@modules/barber/mappers/barber.mapper';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchMapper } from '@modules/branch/mappers/branch.mapper';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BookingMapper } from '@modules/booking/mappers/booking.mapper';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { ReviewStatusEnum } from '@modules/review/enums/review-status.enum';
import { v4 } from 'uuid';
import { UUID } from '@common/types/uuid.type';

export class ReviewMapper {
  static toEntity(dto: Partial<ReviewDto>): Partial<ReviewEntity> {
    const entity = new ReviewEntity();

    entity.id = dto.id ? dto.id : (v4() as UUID);
    entity.user = UserMapper.toEntity(dto.user) as UserEntity;
    entity.barber = BarberMapper.toEntity(dto.barber) as BarberEntity;
    entity.branch = BranchMapper.toEntity(dto.branch) as BranchEntity;
    entity.booking = BookingMapper.toEntity(dto.booking) as BookingEntity;
    entity.barber_rating = dto.barber_rating ? dto.barber_rating : 0.0;
    entity.barber_comment = dto.barber_comment
      ? dto.barber_comment
      : 'Default review comment';
    entity.branch_rating = dto.branch_rating ? dto.branch_rating : 0.0;
    entity.branch_comment = dto.branch_comment
      ? dto.branch_comment
      : 'Default review comment';
    entity.status = dto.status ? dto.status : ReviewStatusEnum.Pending;

    return entity;
  }
}
