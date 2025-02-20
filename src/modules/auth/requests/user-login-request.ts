import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';
import { IsValidIdentifier } from '@common/validators/is-valid-identifier.validator';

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
}
