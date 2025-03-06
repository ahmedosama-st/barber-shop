import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { IsValidIdentifier } from '@common/validators/is-valid-identifier.validator';
import { FCM_TOKEN_VALIDATOR } from '@common/constants';

export class UserLoginRequest {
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

  @ApiProperty({
    description: 'User device token',
    example:
      'eA1b2C3d4E5f6G7H8i9J0kL1mN2oP3qR4sT5uV6wX7yZ8a9bC0D1E2F3G4H5I6J7K8L9M0N',
  })
  @IsString()
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;
}
