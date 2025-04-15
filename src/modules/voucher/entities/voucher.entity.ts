import { BeforeInsert, Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { AbstractEntity } from '@common/database/abstract.entity';
import { VoucherStatusEnum } from '@modules/voucher/enums/voucher-status.enum';

@Entity({ name: 'vouchers' })
export class VoucherEntity extends AbstractEntity {
  @Column({ unique: true })
  code: string;

  @ManyToOne(() => UserEntity, (user) => user.vouchers)
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'timestamp' })
  expiryDate: Date;

  @Column({ default: VoucherStatusEnum.Pending })
  status: string;

  @BeforeInsert()
  defaultExpiryDate() {
    const currentDate = new Date();
    const expiryDate = new Date(currentDate);
    expiryDate.setFullYear(currentDate.getFullYear() + 1); // Set expiry date to one year from now
    this.expiryDate = expiryDate;
  }
}
