import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { RolesEnum } from '@common/enums/roles.enum';
import { AbstractEntity } from '@common/database/abstract.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { PointsTransactionsEntity } from '@modules/points/entities/points-transactions.entity';
import { UserDeviceTokenEntity } from '@modules/user/entities/user-device-token.entity';
import { ClaimsEntity } from '@modules/points/entities/claims.entity';
import { VoucherEntity } from '@modules/voucher/entities/voucher.entity';

@Entity('users')
export class UserEntity extends AbstractEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  username: string;

  @Column()
  password: string;

  @Column({ unique: true })
  phoneNumber: string;

  @Column({ nullable: false })
  countryCode: string;

  @Column({ default: false })
  isActive: boolean;

  @Column({
    type: 'enum',
    enum: RolesEnum,
    default: RolesEnum.Customer,
  })
  role: RolesEnum;

  @Column({ nullable: true })
  resetTokenPassword: string;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpirationPassword: Date;

  @ManyToMany(() => BranchEntity, (branch) => branch.users)
  @JoinTable({
    name: 'user_favorite_branches',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'branch_id' },
  })
  favoriteBranches: BranchEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.user)
  bookings: BookingEntity[];

  @OneToMany(() => ReviewEntity, (review) => review.user)
  reviews: ReviewEntity[];

  @OneToMany(() => UserDeviceTokenEntity, (tokens) => tokens.user, {
    onDelete: 'CASCADE',
  })
  deviceTokens: UserDeviceTokenEntity[];

  @Column({ nullable: true, default: null })
  pictureUrl: string;

  @OneToOne(() => PointsEntity, (points) => points.user, {
    onDelete: 'CASCADE',
  })
  points: PointsEntity;

  @OneToMany(() => PointsEntity, (points) => points.user, {
    onDelete: 'CASCADE',
  })
  pointsTransactions: PointsTransactionsEntity[];

  @OneToMany(() => ClaimsEntity, (claims) => claims.user, {
    onDelete: 'CASCADE',
  })
  claims: ClaimsEntity[];

  @OneToMany(() => VoucherEntity, (voucher) => voucher.user, {
    onDelete: 'CASCADE',
  })
  vouchers: VoucherEntity[];

  get currentToken() {
    return (
      this.deviceTokens?.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      )[0]?.token || null
    );
  }
}
