import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';

@Entity({ name: 'points' })
export class PointsEntity extends AbstractEntity {
  @OneToOne(() => UserEntity, (user) => user.points, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ type: 'int', default: 0 })
  totalEarned: number;

  @Column({ type: 'int', default: 0 })
  totalRedeemed: number;

  @Column({ type: 'int', default: 0 })
  totalWithdrawn: number;
}
