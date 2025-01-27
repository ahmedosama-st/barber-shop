import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, OneToMany, OneToOne } from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { BarberSpecializationEntity } from '@modules/user/entities/barber-specialization.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';

@Entity('barbers')
export class BarberEntity extends AbstractEntity {
  @OneToMany(() => TimeSlotEntity, (timeSlot) => timeSlot.barber)
  timeslots: TimeSlotEntity[];

  @OneToOne(() => UserEntity, null)
  user: UserEntity;

  @Column({ type: 'decimal' })
  experience_years: number;

  @Column({ type: 'decimal', default: 0 })
  rating: number;

  @OneToMany(
    () => BarberSpecializationEntity,
    (specialization) => specialization.barber,
  )
  specializations: BarberSpecializationEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.barber)
  bookings: BookingEntity[];
}
