import { Column, Entity } from 'typeorm';
import { Roles } from '@common/enums/roles.enum';
import { AbstractEntity } from '@common/database/abstract.entity';

@Entity('users')
export class UserEntity extends AbstractEntity {
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true, unique: true })
  username: string;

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
  role: Roles;

  @Column({ nullable: true })
  resetTokenPassword: string;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpirationPassword: Date;
}
