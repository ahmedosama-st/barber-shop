import { AbstractEntity } from '@common/database/abstract.entity';
import { BarberEntity } from '@modules/user/entities/barber.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity('barber_working_hours_exclusions')
export class BarberWorkingHoursExclusionEntity extends AbstractEntity {
  @ManyToOne(() => BarberEntity, (barber) => barber.workingHoursExclusions)
  @JoinColumn()
  barber: BarberEntity;

  @Column({ type: 'timestamp' })
  from: Date;

  @Column({ type: 'timestamp' })
  to: Date;
}
