import { AbstractEntity } from '@common/database/abstract.entity';

import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToOne,
} from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { UUID } from '@common/types/uuid.type';
import { AuditEntity } from '@modules/payment/entities/audit.entity';
import { PriceSnapshotDto } from '@modules/booking/dtos/price-snapshot.dto';

@Entity('bookings')
export class BookingEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity, (user) => user.bookings)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => BarberEntity, (barber) => barber.bookings)
  @JoinColumn({ name: 'barber_id' })
  barber: BarberEntity;

  @ManyToMany(() => TimeSlotEntity, (timeSlot) => timeSlot.bookings)
  @JoinTable({
    name: 'bookings_time_slots',
    joinColumn: { name: 'booking_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'time_slot_id', referencedColumnName: 'id' },
  })
  timeSlots: TimeSlotEntity[];

  @ManyToMany(() => ServiceEntity, (service) => service.bookings)
  @JoinTable({
    name: 'booking_services',
    joinColumn: { name: 'booking_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'service_id', referencedColumnName: 'id' },
  })
  services: ServiceEntity[];

  @ManyToOne(() => BranchEntity)
  @JoinColumn({ name: 'branch_id' })
  branch: BranchEntity;

  @ManyToOne(() => ShopEntity)
  @JoinColumn({ name: 'shop_id' })
  shop: ShopEntity;

  @Column({
    type: 'enum',
    enum: BookingStatusEnum,
    default: BookingStatusEnum.Pending,
  })
  status: BookingStatusEnum;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: {
      from(value: string): number {
        return parseFloat(value);
      },
      to(value: number): string {
        return value.toFixed(2);
      },
    },
  })
  totalAmount: number;

  @Column({ type: 'timestamp', nullable: true })
  paymentDate: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  specialRequests: string | null;

  @Column({ type: 'varchar', nullable: true })
  cancellationReason: string | null;

  @Column({ type: 'boolean', default: false })
  isConfirmed: boolean;

  @Column({ type: 'timestamp', default: null })
  bookingDate: Date;

  @OneToOne(() => ReviewEntity, (review) => review.booking)
  review: ReviewEntity;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'uuid', nullable: true })
  cancelledBy: UUID;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @OneToOne(() => AuditEntity, (audit) => audit.booking)
  audit: AuditEntity;
  
  @Column({ type: 'jsonb', nullable: true })
  priceSnapshot: PriceSnapshotDto;
}
