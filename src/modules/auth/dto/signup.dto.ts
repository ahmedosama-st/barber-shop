import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';
import { Roles } from '../../../constants/roles.enum';

export class SignupDto {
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
  userName: string;

  @ApiProperty({
    description: 'User type',
    enumName: 'Roles',
    enum: Roles,
    example: Roles.Customer,
  })
  @IsNotEmpty()
  userType: Roles;
}
