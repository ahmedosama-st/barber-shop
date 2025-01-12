import { AbstractEntity } from '@common/database/abstract.entity';

import { Column, Entity, ManyToOne } from 'typeorm';
import { ShopEntity } from '@modules/shop/entities/shop.entity';

@Entity('branches')
export class BranchEntity extends AbstractEntity {
  @Column({ type: 'varchar' })
  startTime: string;

  @Column({ type: 'varchar' })
  endTime: string;

  @Column({ type: 'decimal' })
  latitude: string;

  @Column({ type: 'decimal' })
  longitude: string;

  @ManyToOne(() => ShopEntity, (shop) => shop.branches)
  shop: ShopEntity;
}
