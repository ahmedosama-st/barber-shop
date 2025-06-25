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
   @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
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

  @ApiProperty({
    description: 'Years of experience',
    example: 10,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  yearsOfExperience: number;

  @ApiProperty({
    description: 'Branch id',
    example: '123e4567-e89b-12d3-a456-426655440000',
  })
  @IsUUID(4)
  @IsNotEmpty()
  branchId: UUID;

  @ApiProperty({
    description: 'Role',
    example: RolesEnum.Barber,
  })
  @IsNotEmpty()
  @IsEnum(RolesEnum)
  role: RolesEnum;
}
