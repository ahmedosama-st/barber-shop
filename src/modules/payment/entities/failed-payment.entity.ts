import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { FailedPaymentErrorCodeEnum } from '@modules/payment/enums/failed-payment-error-code.enum';
import { UserEntity } from '@modules/user/entities/user.entity';
import { PaymentMethodEnum } from '@modules/payment/enums/payment-method.enum';

@Entity('failed_payments')
@Unique(['user', 'invoiceId', 'errorCode'])
export class FailedPaymentEntity extends AbstractEntity {
  @Column({
    name: 'error_code',
    type: 'enum',
    enum: FailedPaymentErrorCodeEnum,
  })
  errorCode: FailedPaymentErrorCodeEnum;

  @ManyToOne(() => UserEntity, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  user: UserEntity;

  @Column({ name: 'invoice_id', type: 'varchar' })
  invoiceId: string;

  @Column({ name: 'payment_method_id', type: 'enum', enum: PaymentMethodEnum })
  paymentMethodId: PaymentMethodEnum;

  @Column({ name: 'last_four', type: 'varchar', nullable: true })
  lastFour: string;
}
