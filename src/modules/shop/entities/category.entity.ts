import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, OneToMany } from 'typeorm';
import { ShopEntity } from './shop.entity';

@Entity('categories')
export class CategoryEntity extends AbstractEntity {
  @Column()
  @Index('category_name_UNIQUE', { unique: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => ShopEntity, (shop) => shop.category)
  shops: ShopEntity[];
}