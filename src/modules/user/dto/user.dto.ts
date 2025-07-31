import { ApiProperty } from '@nestjs/swagger';
import { RolesEnum } from '@common/enums/roles.enum';
import { UUID } from '@common/types/uuid.type';
import { Exclude, Expose, Transform, Type } from 'class-transformer';
import { PointsDto } from '@modules/points/dtos/points.dto';
import { PointsEntity } from '@modules/points/entities/points.entity';
import { DeviceTokenDto } from '@modules/user/dto/device-token.dto';
// import { ShopDto } from '@modules/shop/dtos/shop.dto';

export class UserDto {
  @ApiProperty({
    description: 'The email address of the user',
    example: 'user@example.com',
  })
  @Expose()
  email: string;

  @ApiProperty({
    description: 'The phone number of the user',
    example: '+123456789',
  })
  @Expose()
  phoneNumber: string;

  @ApiProperty({
    description: 'The username of the user',
    example: 'john_doe',
  })
  @Expose()
  username: string;

  @ApiProperty({
    description: 'The country code of the user’s phone number',
    example: 'US',
  })
  @Expose()
  countryCode: string;

  @ApiProperty({
    description: 'Referral Code',
    example: 'sure-A1B2C3',
  })
  
  @Expose()
  referralCode: string;

  @ApiProperty({
    description: 'User who referred this user',
    type: () => UserDto,
    required: false,
  })
  @Expose({ groups: ['internal'] })
  @Type(() => UserDto)
  referredBy?: UserDto;

  @ApiProperty({
    description: 'Shop associated with the user',
    required: false,
  })
  @Expose({ groups: ['admin'] })
  shop?: any;

  @ApiProperty({
    description: 'Points accumulated by the user',
    type: Number,
    example: 100,
  })
  @Expose()
  @Type(() => PointsDto)
  @Transform(({ value }: { value: PointsEntity }) => (value ? value.points : 0))
  points: PointsDto;

  @ApiProperty({
    description: 'The profile picture URL of the user',
    example: 'https://example.com/profile-picture.jpg',
  })
  @Expose()
  pictureUrl: string;

  @ApiProperty({
    description: 'The unique identifier of the user',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Expose({ groups: ['internal', 'login', 'admin'] })
  id: UUID;

  @Expose({ groups: ['login'] })
  password: string;

  @Expose({ groups: ['internal', 'login'] })
  isActive: boolean;

  @ApiProperty({
    description: 'Role of the user',
    enum: RolesEnum,
    example: RolesEnum.Manager,
  })
  @Expose({ groups: ['internal', 'login', 'admin'] })
  role: RolesEnum;

  @Expose({ groups: ['internal', 'login'] })
  @Type(() => DeviceTokenDto)
  @Transform(({ value }: { value: DeviceTokenDto[] }) =>
    value ? value.map(({ token }) => token) : undefined,
  )
  deviceTokens: DeviceTokenDto[];

  @Expose()
  @Transform(({ obj }) => obj.currentToken)
  currentToken: string;

  @Exclude()
  resetTokenPassword: string;

  @Exclude()
  resetTokenExpirationPassword: Date;
}
