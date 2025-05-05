import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, OneToOne, Unique } from 'typeorm';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity('audits')
@Unique(['booking', 'invoiceId'])
export class AuditEntity extends AbstractEntity {
  @OneToOne(() => BookingEntity, {
    cascade: true,
  })
  @JoinColumn()
  booking: BookingEntity;

  @OneToOne(() => UserEntity, {
    cascade: true,
  })
  @JoinColumn()
  customer: UserEntity;

  @OneToOne(() => BarberEntity, {
    cascade: true,
  })
  @JoinColumn()
  barber: BarberEntity;

  @OneToOne(() => BranchEntity, {
    cascade: true,
  })
  @JoinColumn()
  branch: BranchEntity;

  @Column({ name: 'invoice_id', type: 'varchar' })
  invoiceId: string;

  @Column({ name: 'amount', type: 'integer' })
  amount: number;
}
