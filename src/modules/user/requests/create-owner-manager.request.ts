import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';

export class CreateOwnerManagerRequest extends CreateUserRequest {
  @ApiProperty({
    description: 'User role - Owner or Manager',
    enum: [RolesEnum.Owner, RolesEnum.Manager],
    example: RolesEnum.Owner,
  })
  @IsNotEmpty()
  @IsEnum([RolesEnum.Owner, RolesEnum.Manager], {
    message: 'Role must be either Owner or Manager',
  })
  role: RolesEnum.Owner | RolesEnum.Manager;
}