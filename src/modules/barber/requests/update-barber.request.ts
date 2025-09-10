import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UUID } from '@common/types/uuid.type';

export class UpdateBarberRequest {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    example: 'John Doe',
    type: String,
    description: 'Name of the barber',
  })
  name?: string;

  @IsOptional()
  @IsBoolean()
  @ApiPropertyOptional({
    example: true,
    type: Boolean,
    description: 'Availability status of the barber',
  })
  available?: boolean;

  @IsOptional()
  @IsUUID()
  @ApiPropertyOptional({
    example: 'd230b477-e61d-4b69-9f94-d1fee468534d',
    type: String,
    description: 'Branch ID where the barber works',
  })
  branchId?: UUID;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    example: '+966',
    type: String,
    description: 'Country code for phone number',
  })
  countryCode?: string;

  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({
    example: 'barber@example.com',
    type: String,
    description: 'Email address of the barber',
  })
  email?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    example: '503434233',
    type: String,
    description: 'Phone number of the barber',
  })
  phoneNumber?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiPropertyOptional({
    example: 5,
    type: Number,
    description: 'Years of experience of the barber',
  })
  yearsOfExperience?: number;
}
