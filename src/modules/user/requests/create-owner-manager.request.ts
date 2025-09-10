import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsUUID } from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';
import { CreateUserRequest } from '@modules/auth/requests/create-user.request';
import { UUID } from '@common/types/uuid.type';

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

  @ApiProperty({
    description: 'Shop ID to assign the owner or manager to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  shopId: UUID;
}
