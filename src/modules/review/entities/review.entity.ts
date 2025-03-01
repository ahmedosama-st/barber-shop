import { AbstractEntity } from '@common/database/abstract.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  Unique,
} from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { ReviewStatusEnum } from '@modules/review/enums/review-status.enum';

@Entity({ name: 'reviews' })
@Unique(['user', 'booking'])
export class ReviewEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity, (user) => user.reviews)
  @JoinColumn({ name: 'user_id' })
  @Index({ unique: false })
  user: UserEntity;

  @ManyToOne(() => BarberEntity, (barber) => barber.reviews)
  @JoinColumn({ name: 'barber_id' })
  @Index()
  barber: BarberEntity;

  @ManyToOne(() => BranchEntity, (branch) => branch.reviews)
  @JoinColumn({ name: 'branch_id' })
  branch: BranchEntity;

  @OneToOne(() => BookingEntity, (booking) => booking.review)
  @JoinColumn({ name: 'booking_id' })
  @Index()
  booking: BookingEntity;

  @Column({
    type: 'enum',
    enum: ReviewStatusEnum,
    default: ReviewStatusEnum.Pending,
  })
  @Index({ unique: false })
  status: ReviewStatusEnum;

  @Column({ type: 'decimal', default: '0.0' })
  barber_rating: number;

  @Column({ type: 'text', default: null, nullable: true })
  barber_comment: string;

  @Column({ type: 'decimal', default: '0.0' })
  branch_rating: number;

  @Column({ type: 'text', default: null, nullable: true })
  branch_comment: string;
}
