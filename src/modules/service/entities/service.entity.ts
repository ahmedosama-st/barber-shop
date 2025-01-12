import { AbstractEntity } from '@common/database/abstract.entity';

import { Column, Entity, Index, ManyToMany } from 'typeorm';
import { ShopEntity } from '@modules/shop/entities/shop.entity';

@Entity('services')
export class ServiceEntity extends AbstractEntity {
  @Column({ type: 'varchar' })
  @Index('service_name_UNIQUE', { unique: true })
  name: string;

  @Column({ type: 'decimal' })
  price: number;

  @ManyToMany(() => ShopEntity, (shop) => shop.services)
  shops: ShopEntity[];
}
