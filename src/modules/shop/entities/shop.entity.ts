import { AbstractEntity } from '../../../abstract/abstract.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Service } from './service.entity';

@Entity()
export class Shop extends AbstractEntity {
  @Column()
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

  @OneToMany(() => Service, ({ shop }) => shop, { cascade: true })
  services: Service[];

  @Column({ nullable: true })
  mobileNumber: string;

  @Column({ nullable: true })
  workingHours: string;
}
