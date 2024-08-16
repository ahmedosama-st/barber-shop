// src/shop/service.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ShopEntity } from './shop.entity';

@Entity()
export class ServiceEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    name: string;

    @Column('decimal')
    price: number;


    
    @ManyToOne(() => ShopEntity, (shop) => shop.services)
    shop: ShopEntity;
}