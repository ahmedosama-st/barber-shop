import { AbstractEntity } from '@common/database/abstract.entity';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { UserEntity } from '@modules/user/entities/user.entity';
import { TimeSlotEntity } from '@modules/booking/entities/time-slot.entity';
import { BarberSpecializationEntity } from '@modules/barber/entities/barber-specialization.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { BarberWorkingHoursExclusionEntity } from '@modules/working-hours/entities/barber-working-hours-exclusion.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity('barbers')
export class BarberEntity extends AbstractEntity {
  @OneToMany(() => TimeSlotEntity, (timeSlot) => timeSlot.barber)
  timeslots: TimeSlotEntity[];

  @OneToOne(() => UserEntity, { eager: true, cascade: true })
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'varchar', default: 'John doe' })
  name: string;

  @Column({ type: 'decimal' })
  experience_years: number;

  @Column({ type: 'decimal', default: 0 })
  rating: number;

  @OneToMany(
    () => BarberSpecializationEntity,
    (specialization) => specialization.barber,
    { eager: true, cascade: true },
  )
  specializations: BarberSpecializationEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.barber, {
    cascade: true,
  })
  bookings: BookingEntity[];

  @Column({ type: 'boolean', default: true })
  available: boolean;

  @ManyToMany(() => WorkingHourEntity, (workingHour) => workingHour.barbers)
  @JoinTable({
    name: 'barbers_working_hours',
    joinColumn: { name: 'barber_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'working_hour_id', referencedColumnName: 'id' },
  })
  workingHours: WorkingHourEntity[];

  @OneToMany(
    () => BarberWorkingHoursExclusionEntity,
    (exclusion) => exclusion.barber,
    { cascade: true },
  )
  workingHoursExclusions: BarberWorkingHoursExclusionEntity[];

  @ManyToOne(() => BranchEntity, (branch) => branch.barbers, {
    onDelete: 'CASCADE',
  })
  branch: BranchEntity;
}
