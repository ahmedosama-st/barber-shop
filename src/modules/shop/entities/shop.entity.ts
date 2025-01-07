import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, Index, JoinTable, ManyToMany } from 'typeorm';
import { ServiceEntity } from '@modules/service/entities/service.entity';

@Entity('shops')
export class ShopEntity extends AbstractEntity {
  @Column()
  @Index('shop_name_UNIQUE', { unique: true })
  name: string;

  @Column()
  latitude: string;

  @Column()
  longitude: string;

  @Column({ nullable: true })
  pictureUrl: string;

  @Column({ default: 0 })
  rate: string;

  @Column()
  category: string;

  @Column()
  description: string;

  @Column({ nullable: true })
  mobileNumber: string;

  @Column({ nullable: true })
  workingHours: string;

  @ManyToMany(() => ServiceEntity, (service) => service.shops)
  @JoinTable()
  services: ServiceEntity[];
}
