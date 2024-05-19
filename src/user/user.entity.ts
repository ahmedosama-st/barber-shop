import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { UserType } from './user-type.enum';

@Entity()
export class UserEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ unique: true })
    email: string;
    
    @Column({ nullable: true })
    userName: string;

    @Column()
    password: string;

    @Column({ unique: true })
    phoneNumber: string;


    @Column({ nullable: false })
    countryCode: string;



    @Column({ nullable: false })
    isActive: boolean = false;


    @Column(
        {
            type: 'enum',
            enum: UserType,
            default: UserType.Customer
        }
    )
    userType: UserType;



    @Column({ nullable: true })
    resetTokenPassword: string;

    @Column({ type: 'timestamp', nullable: true })
    resetTokenExpirationPassword: Date;


}