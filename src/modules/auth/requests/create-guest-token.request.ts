import { IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FCM_TOKEN_VALIDATOR } from '@common/constants';

export class CreateGuestTokenRequest {
  @ApiProperty({ description: 'User device token' })
  @IsOptional()
  @Matches(FCM_TOKEN_VALIDATOR.pattern, FCM_TOKEN_VALIDATOR.options)
  deviceToken?: string;
}
