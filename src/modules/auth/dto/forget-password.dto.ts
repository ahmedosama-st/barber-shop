import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MaxLength, MinLength } from 'class-validator';

export class ForgetPasswordDto {
  @ApiProperty({
    description: 'Phone Number without country code',
    example: '552123221',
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
}
