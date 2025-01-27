import { AbstractEntity } from '@common/database/abstract.entity';

import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
} from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/user/entities/barber.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BookingStatusEnum } from '@common/enums/booking-status.enum';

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
  timeSlots: TimeSlotEntity;

  @ManyToMany(() => ServiceEntity, (service) => service.bookings)
  @JoinTable({
    name: 'booking_services',
    joinColumn: { name: 'booking_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'service_id', referencedColumnName: 'id' },
  })
  services: ServiceEntity[];

  @Column({
    type: 'enum',
    enum: BookingStatusEnum,
    default: BookingStatusEnum.Pending,
  })
  status: BookingStatusEnum;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: 'timestamp', nullable: true })
  paymentDate: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  specialRequests: string | null;

  @Column({ type: 'varchar', nullable: true })
  cancellationReason: string | null;

  @Column({ type: 'boolean', default: false })
  isConfirmed: boolean;
}
