import { Column, Entity, Unique } from 'typeorm';
import { UUID } from '@common/types/uuid.type';
import { AbstractEntity } from '@common/database/abstract.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { PolymorphicParent } from 'typeorm-polymorphic';

@Entity('working_hour_exclusions')
@Unique(['entityId', 'entityType', 'from', 'to', 'startTime', 'endTime'])
export class WorkingHourExclusionEntity extends AbstractEntity {
  @Column({ type: 'uuid', nullable: false })
  entityId: UUID;

  @Column({ type: 'varchar', nullable: false })
  entityType: 'BranchEntity' | 'BarberEntity';

  @PolymorphicParent(() => [BarberEntity, BranchEntity])
  owner: BarberEntity | BranchEntity;

  @Column({ type: 'date' })
  from: Date;

  @Column({ type: 'date' })
  to: Date;

  @Column({ type: 'time', default: null, nullable: true })
  startTime: string | null;

  @Column({ type: 'time', default: null, nullable: true })
  endTime: string | null;
}
