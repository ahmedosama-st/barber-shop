import { AbstractEntity } from '@common/database/abstract.entity';
import { BeforeInsert, Column, Entity, ManyToMany, Unique } from 'typeorm';
import { DaysEnum } from '@common/enums/days.enum';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';

@Unique(['day', 'startTime', 'endTime'])
@Entity({ name: 'working_hours' })
export class WorkingHourEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: DaysEnum })
  day: string;

  @Column({ type: 'time', nullable: true })
  startTime: string;

  @Column({ type: 'time', nullable: true })
  endTime: string;

  @Column({ type: 'date', default: new Date() })
  from: Date;

  @Column({ type: 'date', default: null })
  to: Date;

  @ManyToMany(() => BranchEntity, (branch) => branch.workingHours, {
    cascade: true,
  })
  branches: BranchEntity[];

  @ManyToMany(() => BarberEntity, (barber) => barber.workingHours, {
    cascade: true,
  })
  barbers: BarberEntity[];

  @BeforeInsert()
  setToDate() {
    const fromDate = this.from ? new Date(this.from) : new Date();
    this.to = new Date(fromDate.setFullYear(fromDate.getFullYear() + 1));
  }
}
