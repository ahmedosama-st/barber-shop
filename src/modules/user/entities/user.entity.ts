import { Entity, Column } from 'typeorm';
import { Roles } from '../../../constants/roles-enum';
import { AbstractEntity } from '../../../abstract/abstract.entity';

@Entity()
export class User extends AbstractEntity {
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

  @Column({
    type: 'enum',
    enum: Roles,
    default: Roles.Customer,
  })
  userType: Roles;

  @Column({ nullable: true })
  resetTokenPassword: string;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpirationPassword: Date;
}
