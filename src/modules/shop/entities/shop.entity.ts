import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';

@Entity('shops')
export class ShopEntity extends AbstractEntity {
  @Column()
  @Index('shop_name_UNIQUE', { unique: true })
  name: string;

  @Column({ default: 0, type: 'decimal' })
  rate: string;

  @Column()
  category: string;

  @Column()
  description: string;

  @Column({ type: 'varchar' })
  countryCode: string;

  @Column({ type: 'varchar' })
  phoneNumber: string;

  @OneToMany(() => BranchEntity, (branch) => branch.shop)
  branches: BranchEntity[];
}
