import { Roles } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';

export class UserDto {
  id: UUID;
  email: string;
  phoneNumber: string;
  username: string;
  password: string;
  countryCode: string;
  isActive: boolean;
  role: Roles;
  resetTokenPassword: string;
  resetTokenExpirationPassword: Date;
}
