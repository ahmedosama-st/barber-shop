import { AbstractEntity } from '@common/database/abstract.entity';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { ShopEntity } from '@modules/shop/entities/shop.entity';
import { WorkingHourEntity } from '@modules/working-hours/entities/working-hour.entity';
import { ServiceEntity } from '@modules/service/entities/service.entity';
import { UserEntity } from '@modules/user/entities/user.entity';
import { BarberEntity } from '@modules/barber/entities/barber.entity';
import { Expose } from 'class-transformer';
import { ReviewEntity } from '@modules/review/entities/review.entity';
import { BookingEntity } from '@modules/booking/entities/booking.entity';
import { WorkingHourExclusionEntity } from '@modules/working-hours/entities/working-hour-exclusion.entity';
import { PolymorphicChildren } from 'typeorm-polymorphic';

@Entity('branches')
export class BranchEntity extends AbstractEntity {
  @Column({ type: 'decimal' })
  latitude: string;

  @Column({ type: 'decimal' })
  longitude: string;

  @Column({ type: 'varchar' })
  countryCode: string;

  @Column({ type: 'varchar', unique: true })
  phoneNumber: string;

  @Column({ type: 'varchar', nullable: true })
  thumbnailUrl: string;

  @Column({ type: 'varchar' })
  street: string;

  @Column({ type: 'varchar' })
  city: string;

  @Column({ type: 'integer', nullable: true })
  buildingNumber: number;

  @Column({ type: 'integer', nullable: true })
  postalCode: number;

  @ManyToOne(() => ShopEntity, (shop) => shop.branches, {
    cascade: true,
    nullable: false,
  })
  shop: ShopEntity;

  @ManyToMany(() => WorkingHourEntity, (workingHour) => workingHour.branches)
  @JoinTable({
    name: 'branches_working_hours',
    joinColumn: { name: 'branch_id' },
    inverseJoinColumn: { name: 'working_hour_id' },
  })
  workingHours: WorkingHourEntity[];

  @ManyToMany(() => ServiceEntity, (service) => service.branches)
  @JoinTable({
    name: 'branches_services',
    joinColumn: { name: 'branch_id' },
    inverseJoinColumn: { name: 'service_id' },
  })
  services: ServiceEntity[];

  @ManyToMany(() => UserEntity, (user) => user.favoriteBranches)
  users: UserEntity[];

  @PolymorphicChildren(() => WorkingHourExclusionEntity)
  workingHoursExclusions: WorkingHourExclusionEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.branch)
  bookings: BookingEntity[];

  @OneToMany(() => BarberEntity, (barber) => barber.branch)
  barbers: BarberEntity[];

  @ManyToOne(() => UserEntity, {
    nullable: true,
    eager: true,
    onDelete: 'CASCADE',
  })
  owner: UserEntity;

  @Expose()
  isOpen?: boolean;

  @Expose()
  isFavorite?: boolean;

  @OneToMany(() => ReviewEntity, (review) => review.branch)
  reviews: ReviewEntity[];

  @Column({ default: 0, type: 'decimal', precision: 5, scale: 2 })
  rating: number = 0;

  @Column({ type: 'text', nullable: true })
  qrcode: string;

  @Column({ type: 'boolean', default: false })
  isActive: boolean;

  @Column({
    type: 'decimal',
    transformer: {
      from: (value: number) => Number(value),
      to: (value: number) => Number(value),
    },
  })
  commission: number;

  @Column({ type: 'varchar', unique: true, nullable: true })
  taxNumber: string;
}
