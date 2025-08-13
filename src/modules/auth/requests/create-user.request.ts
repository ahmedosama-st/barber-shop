import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { FCM_TOKEN_VALIDATOR } from '@common/constants';

export class CreateUserRequest {
  @ApiPropertyOptional({
    description: 'User email',
    example: 'johnDoe@gmail.com',
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'User password',
    example: 'password',
  })
  @IsNotEmpty()
  @MinLength(6)
  @IsOptional()
  password?: string;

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
    description: 'User full name',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  username: string;

  @ApiPropertyOptional({ description: 'User device token' })
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;


  @ApiPropertyOptional({ description: 'Referral code' })
  @IsOptional()
  referralCode?:string;
}
