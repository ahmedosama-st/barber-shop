import { AbstractEntity } from '@common/database/abstract.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';

@Entity('branch_working_hours_exclusions')
export class BranchWorkingHoursExclusionEntity extends AbstractEntity {
  @ManyToOne(() => BranchEntity, (branch) => branch.workingHoursExclusions)
  @JoinColumn()
  branch: BranchEntity;
  @Column({ type: 'timestamp' })
  from: Date;
  @Column({ type: 'timestamp' })
  to: Date;
}
