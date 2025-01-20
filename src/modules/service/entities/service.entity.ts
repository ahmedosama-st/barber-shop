import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, ManyToMany } from 'typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity('services')
export class ServiceEntity extends AbstractEntity {
  @Column({ type: 'varchar' })
  @Index('service_name_UNIQUE', { unique: true })
  name: string;

  @Column({ type: 'decimal' })
  price: number;

  @Column({ type: 'integer' })
  averageDuration: number;

  @ManyToMany(() => BranchEntity, (branch) => branch.services)
  branches: BranchEntity[];
}
