import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { PointsTransactionEnum } from '@modules/points/enums/points-transaction.enum';

@Entity({ name: 'points_transactions' })
export class PointsTransactionsEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity, (user) => user.pointsTransactions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  user: UserEntity;

  @ManyToOne(() => BookingEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  booking: BookingEntity;

  @Column({ type: 'int', default: 0 })
  pointsChange: number;

  @Column({ type: 'enum', enum: PointsTransactionEnum })
  type: PointsTransactionEnum;

  @Column({ type: 'text', nullable: true })
  description: string;
}
