import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ServiceEntity } from './service.entity';

@Entity()
export class ShopEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column()
    latitude: string;

    @Column()
    longitude: string;
    
    @Column({ nullable: true })
    pictureUrl: string;

    @Column({  default: 0 })
    rate: string;

    @Column()
    category: string;

    @Column()
    description: string;

    @OneToMany(() => ServiceEntity, (service) => service.shop, { cascade: true })
    services: ServiceEntity[];

    @Column({ nullable: true })
    mobileNumber: string;

    @Column({ nullable: true })
    workingHours: string;


    // @OneToMany(() => Barber, barber => barber.barberShop)
    // barbers: Barber[];
}