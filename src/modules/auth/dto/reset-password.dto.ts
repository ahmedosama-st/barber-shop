import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Token sent to email',
    example: 'TokenGenerated',
  })
  @IsNotEmpty()
  token: string;

  @ApiProperty({
    description: 'New password',
    example: 'password',
  })
  @IsNotEmpty()
  password: string;
}
