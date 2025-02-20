import { AbstractEntity } from '@common/database/abstract.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';

@Entity('barber_specializations')
export class BarberSpecializationEntity extends AbstractEntity {
  @ManyToOne(() => BarberEntity, (barber) => barber.specializations)
  @JoinColumn({ name: 'barber_id' })
  barber: BarberEntity;

  @OneToOne(() => ServiceEntity, null, { eager: true })
  @JoinColumn({ name: 'service_id' })
  service: ServiceEntity;

  @Column({ type: 'int' })
  yearsOfExperience: number;

  @Column({ type: 'decimal', default: null })
  priceOverride: number;
}
