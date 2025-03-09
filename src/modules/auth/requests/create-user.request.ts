import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { FCM_TOKEN_VALIDATOR } from '@common/constants';
import { Roles } from '@common/enums/roles.enum';

export class CreateUserRequest {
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
  role: Roles;

  @ApiProperty({ description: 'User device token' })
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;
}
