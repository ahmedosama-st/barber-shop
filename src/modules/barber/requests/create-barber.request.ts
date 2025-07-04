import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UUID } from '@common/types/uuid.type';
import { RolesEnum } from '@common/enums/roles.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBarberRequest {
  @IsNotEmpty()
  @IsString()
  name: string;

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

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  yearsOfExperience: number;

  @IsUUID(4)
  @IsNotEmpty()
  branchId: UUID;

  @IsNotEmpty()
  @IsEnum(RolesEnum)
  role: RolesEnum;
}
