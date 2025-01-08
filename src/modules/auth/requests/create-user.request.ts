import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Roles } from '@common/enums/roles.enum';
import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { UserDto } from '@modules/user/dto/user.dto';

class CreateUserProp extends PickType(UserDto, [
  'email',
  'phoneNumber',
  'username',
  'countryCode',
  'role',
]) {}

export class CreateUserRequest extends IntersectionType(
  CreateUserProp,
  UserDto,
) {
  @ApiProperty({
    description: 'User email',
    example: 'johnDoe@gmail.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'password',
  })
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'Phone Number without country code',
    example: '552121221',
  })
  @IsNotEmpty()
  @MinLength(9)
  @MaxLength(9)
  @IsString()
  @Matches(/^(5\d{8})$/, { message: 'Invalid phone number' })
  phoneNumber: string;

  @ApiProperty({
    description: 'Country code',
    example: '+966',
  })
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5)
  countryCode: string;

  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiProperty({
    description: 'User type',
    enumName: 'Roles',
    enum: Roles,
    example: Roles.Customer,
  })
  @IsNotEmpty()
  @IsEnum(Roles)
  userType: Roles;
}
