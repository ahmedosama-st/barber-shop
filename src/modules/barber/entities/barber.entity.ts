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
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';
import { PolymorphicChildren } from 'typeorm-polymorphic';

@Entity('barbers')
export class BarberEntity extends AbstractEntity {
  @OneToMany(() => TimeSlotEntity, (timeSlot) => timeSlot.barber)
  timeslots: TimeSlotEntity[];

  @OneToOne(() => UserEntity, {
    onDelete: 'CASCADE',
    nullable: false,
    eager: true,
  })
  @JoinColumn()
  user: UserEntity;

  @Column({ type: 'decimal' })
  experience_years: number;

  @Column({ default: 0, type: 'decimal', precision: 5, scale: 2 })
  rating: number;

  @OneToMany(
    () => BarberSpecializationEntity,
    (specialization) => specialization.barber,
    { cascade: true },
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

  @PolymorphicChildren(() => WorkingHourExclusionEntity)
  workingHoursExclusions: WorkingHourExclusionEntity[];

  @ManyToOne(() => BranchEntity, (branch) => branch.barbers, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  branch: BranchEntity;

  @OneToMany(() => ReviewEntity, (review) => review.barber)
  reviews: ReviewEntity[];

  get name() {
    return this.user?.username;
  }
}
