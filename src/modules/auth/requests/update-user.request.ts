import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, MinLength } from 'class-validator';
import { Roles } from '@common/enums/roles.enum';

export class UpdateUserRequest {
  @ApiProperty({
    description: 'User password',
    example: 'password',
  })
  @IsOptional()
  @MinLength(6)
  password: string;

  @ApiProperty({
    description: 'User type',
    enumName: 'Roles',
    enum: Roles,
    example: Roles.Customer,
  })
  @IsOptional()
  @IsEnum(Roles)
  userType: Roles;

  @ApiProperty({
    description: 'User status',
    example: true,
  })
  @IsOptional()
  isActive: boolean;

  @ApiProperty({
    description: 'User reset token password',
    example: 'password',
  })
  @IsOptional()
  resetTokenPassword: string;

  @ApiProperty({
    description: 'User reset token expiration',
    example: '2021-09-01T00:00:00.000Z',
  })
  @IsOptional()
  resetTokenExpirationPassword: Date;

  @ApiProperty({
    description: 'User device token',
    example:
      'eA1b2C3d4E5f6G7H8i9J0kL1mN2oP3qR4sT5uV6wX7yZ8a9bC0D1E2F3G4H5I6J7K8L9M0N',
  })
  @IsOptional()
  deviceToken: string;
}
