import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, ManyToMany } from 'typeorm';
import { DaysEnum } from '@common/enums/days.enum';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity({ name: 'working_hours' })
export class WorkingHourEntity extends AbstractEntity {
  @Column({ type: 'enum', enum: DaysEnum })
  day: string;

  @Column({ type: 'varchar', nullable: true })
  startTime: string;

  @Column({ type: 'varchar', nullable: true })
  endTime: string;

  @ManyToMany(() => BranchEntity, (branch) => branch.workingHours)
  branches: BranchEntity[];
}
