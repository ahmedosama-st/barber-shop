import { Roles } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';
import { Exclude, Expose } from 'class-transformer';

export class UserDto {
  @Exclude()
  id: UUID;
  @Expose()
  email: string;
  @Expose()
  phoneNumber: string;
  @Expose()
  username: string;
  @Exclude()
  password: string;
  @Expose()
  countryCode: string;
  @Expose()
  isActive: boolean;
  @Expose()
  role: Roles;
  @Exclude()
  resetTokenPassword: string;
  @Exclude()
  resetTokenExpirationPassword: Date;
}
