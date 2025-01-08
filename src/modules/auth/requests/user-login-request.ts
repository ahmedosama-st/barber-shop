import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';
import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { UserDto } from '@modules/user/dto/user.dto';
import { IsValidIdentifier } from '@common/validators/is-valid-identifier.validator';

export class UserLoginProp extends PickType(UserDto, [
  'password',
  'countryCode',
]) {}

export class UserLoginRequest extends IntersectionType(UserLoginProp, UserDto) {
  @ApiProperty({
    description: 'User identifier: Email or Phone Number',
    examples: ['john@doe.com', '+966501234567', '501234567'],
  })
  @IsNotEmpty()
  @IsValidIdentifier()
  identifier: string;

  @ApiProperty({
    description: 'User password',
    example: 'secret',
  })
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
