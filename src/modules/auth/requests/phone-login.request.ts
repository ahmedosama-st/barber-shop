import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { FCM_TOKEN_VALIDATOR } from '@common/constants';

export class PhoneLoginRequest {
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

  @ApiPropertyOptional({ description: 'User device token' })
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;
}
