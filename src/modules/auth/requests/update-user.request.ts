import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, MinLength } from 'class-validator';
import { RolesEnum } from '@common/enums/roles.enum';
import { DeviceTokenDto } from '@modules/user/dto/device-token.dto';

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
    enum: RolesEnum,
    example: RolesEnum.Customer,
  })
  @IsOptional()
  @IsEnum(RolesEnum)
  role: RolesEnum;

  @IsOptional()
  refreshToken: string;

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

  @ApiProperty({ description: 'User device token' })
  @IsOptional()
  deviceTokens: DeviceTokenDto[];
}
