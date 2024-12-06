import { Entity, Column, ManyToOne } from 'typeorm';
import { Shop } from './shop.entity';
import { AbstractEntity } from '../../../abstract/abstract.entity';

@Entity()
export class Service extends AbstractEntity {
  @Column()
  name: string;

  @Column('decimal')
  price: number;

  @ManyToOne(() => Shop, ({ services }) => services)
  shop: Shop;
}
