import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, OneToMany } from 'typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';

@Entity('shops')
export class ShopEntity extends AbstractEntity {
  @Column()
  @Index('shop_name_UNIQUE', { unique: true })
  name: string;

  @Column({ default: 0, type: 'decimal', precision: 5, scale: 2 })
  rate: number = 0;

  @Column()
  category: string;

  @Column()
  description: string;

  @OneToMany(() => BranchEntity, (branch) => branch.shop)
  branches: BranchEntity[];

  @OneToMany(() => UserEntity, (user) => user.shop)
  users: UserEntity[];
}
