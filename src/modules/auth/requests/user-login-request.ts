import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, Matches, MinLength } from 'class-validator';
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
  
  @IsOptional()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ description: 'User device token' })
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;
}
