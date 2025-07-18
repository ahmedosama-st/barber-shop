import { AbstractEntity } from '@common/database/abstract.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  Unique,
} from 'typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';

@Entity('audits')
@Unique(['booking', 'invoiceId'])
export class AuditEntity extends AbstractEntity {
  @OneToOne(() => BookingEntity, (booking) => booking.audit, {
    cascade: true,
  })
  @JoinColumn()
  booking: BookingEntity;

  @ManyToOne(() => UserEntity, {
    cascade: true,
  })
  @JoinColumn()
  customer: UserEntity;

  @ManyToOne(() => BarberEntity, {
    cascade: true,
  })
  @JoinColumn()
  barber: BarberEntity;

  @ManyToOne(() => BranchEntity, {
    cascade: true,
  })
  @JoinColumn()
  branch: BranchEntity;

  @Column({ name: 'invoice_id', type: 'varchar' })
  invoiceId: string;

  @Column({ name: 'amount', type: 'integer' })
  amount: number;

  @Column({ name: 'payment_method_id', type: 'enum', enum: PaymentMethodEnum })
  paymentMethodId: PaymentMethodEnum;

  @Column({ name: 'last_four', type: 'varchar', nullable: true })
  lastFour: string;
}
