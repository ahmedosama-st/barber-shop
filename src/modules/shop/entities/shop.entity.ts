import { AbstractEntity } from '@common/database/abstract.entity';
import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  OneToMany,
} from 'typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity('shops')
export class ShopEntity extends AbstractEntity {
  @Column()
  @Index('shop_name_UNIQUE', { unique: true })
  name: string;

  @Column({ nullable: true })
  pictureUrl: string;

  @Column({ default: 0, type: 'decimal' })
  rate: string;

  @Column()
  category: string;

  @Column()
  description: string;

  @Column({ type: 'varchar' })
  mobileNumber: string;

  @ManyToMany(() => ServiceEntity, (service) => service.shops)
  @JoinTable()
  services: ServiceEntity[];

  @OneToMany(() => BranchEntity, (branch) => branch.shop)
  branches: BranchEntity[];
}
