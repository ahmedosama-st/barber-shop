import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, ManyToMany, ManyToOne, Unique } from 'typeorm';
import { SlotAvailabilityEnum } from '@modules/booking/enums/slot-availability.enum';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';

@Entity('time_slots')
@Unique(['date', 'startTime', 'endTime', 'barber'])
export class TimeSlotEntity extends AbstractEntity {
  @ManyToOne(() => BarberEntity, (barber) => barber.timeslots, {
    onDelete: 'CASCADE',
  })
  barber: BarberEntity;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time' })
  startTime: string;

  @Column({ type: 'time' })
  endTime: string;

  @Column({
    type: 'enum',
    enum: SlotAvailabilityEnum,
    default: SlotAvailabilityEnum.Available,
  })
  status: SlotAvailabilityEnum;

  @ManyToMany(() => BookingEntity, (booking) => booking.timeSlots)
  bookings: BookingEntity[];
}
