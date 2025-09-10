import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';

export class UpdateManagerOwnerRequest {
  @ApiProperty({
    description: 'User email address',
    example: 'manager@example.com',
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({
    description: 'Username',
    example: 'john_manager',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  username?: string;

  @ApiProperty({
    description: 'Phone number',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({
    description: 'Country code',
    example: 'US',
  })
  @IsOptional()
  @IsString()
  countryCode?: string;

  @ApiProperty({
    description: 'User role',
    enum: [RolesEnum.Owner, RolesEnum.Manager],
    example: RolesEnum.Manager,
  })
  @IsOptional()
  @IsEnum([RolesEnum.Owner, RolesEnum.Manager], {
    message: 'Role must be either Owner or Manager',
  })
  role?: RolesEnum.Owner | RolesEnum.Manager;

  @ApiProperty({
    description: 'Shop ID to assign the user to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID()
  shopId?: UUID;

  @ApiProperty({
    description: 'User active status',
    example: true,
  })
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({
    description: 'Profile picture URL',
    example: 'https://example.com/profile.jpg',
  })
  @IsOptional()
  @IsString()
  pictureUrl?: string;
}
