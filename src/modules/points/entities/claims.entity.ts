import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { ClaimStatusEnum } from '@modules/points/enums/claim-status.enum';

@Entity({ name: 'claims' })
export class ClaimsEntity extends AbstractEntity {
  @Column({ type: 'timestamp' })
  requestedOn: Date;

  @Column({ type: 'timestamp', nullable: true, default: null })
  approvedOn: Date;

  @Column({ type: 'timestamp', nullable: true, default: null })
  rejectedOn: Date;

  @Column({ type: 'varchar', nullable: true, default: null })
  rejectionReason: string;

  @Column({
    type: 'enum',
    enum: ClaimStatusEnum,
    default: ClaimStatusEnum.Pending,
  })
  status: ClaimStatusEnum;

  @ManyToOne(() => UserEntity, (user) => user.claims, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'int' })
  amount: number;
}
