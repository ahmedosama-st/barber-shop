import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { BranchEntity } from '@modules/branch/entities/branch.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { CategoryEntity } from './category.entity';

@Entity('shops')
export class ShopEntity extends AbstractEntity {
  @Column()
  @Index('shop_name_UNIQUE', { unique: true })
  name: string;

  @Column({ default: 0, type: 'decimal', precision: 5, scale: 2 })
  rate: number = 0;

  @ManyToOne(() => CategoryEntity, (category) => category.shops)
  @JoinColumn({ name: 'category_id' })
  category: CategoryEntity;

  @Column({ name: 'category_id' })
  categoryId: string;

  @Column()
  description: string;

  @Column({ nullable: true })
  company_name: string;

  @Column({ nullable: true })
  @Index('shop_commercial_registration_number_UNIQUE', { unique: true })
  commercial_registration_number: string;

  @Column({ nullable: true })
  @Index('shop_iban_UNIQUE', { unique: true })
  iban: string;

  @OneToMany(() => BranchEntity, (branch) => branch.shop)
  branches: BranchEntity[];

  @OneToMany(() => UserEntity, (user) => user.shop)
  users: UserEntity[];
}
