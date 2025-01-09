import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  MinLength,
} from 'class-validator';
import { Roles } from '@common/enums/roles.enum';
import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { UserDto } from '@modules/user/dto/user.dto';
import { UUID } from '@common/types/uuid.type';

class UpdateUserProp extends PickType(UserDto, [
  'id',
  'role',
  'isActive',
  'password',
  'resetTokenPassword',
  'resetTokenExpirationPassword',
]) {}

export class UpdateUserRequest extends IntersectionType(
  UpdateUserProp,
  UserDto,
) {
  @ApiProperty({
    description: 'User id',
    example: '7c41244b-4ee5-4d8b-8209-f6dad2ae21c5',
  })
  @IsNotEmpty()
  @IsUUID()
  id: UUID;

  @ApiProperty({
    description: 'User password',
    example: 'password',
  })
  @IsOptional()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'User type',
    enumName: 'Roles',
    enum: Roles,
    example: Roles.Customer,
  })
  @IsOptional()
  @IsEnum(Roles)
  userType: Roles;

  @ApiProperty({
    description: 'User status',
    example: true,
  })
  @IsOptional()
  isActive: boolean;

  @ApiProperty({
    description: 'User reset token password',
    example: 'password',
  })
  @IsOptional()
  resetTokenPassword: string;

  @ApiProperty({
    description: 'User reset token expiration',
    example: '2021-09-01T00:00:00.000Z',
  })
  @IsOptional()
  resetTokenExpirationPassword: Date;
}
