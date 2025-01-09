import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  LATITUDE_VALIDATOR,
  LONGITUDE_VALIDATOR,
  MOBILE_NUMBER_VALIDATOR,
  RATE_VALIDATOR,
  WORKING_HOURS_VALIDATOR,
} from '@common/constants';

class CreateShopProp extends PickType(ShopDto, [
  'name',
  'latitude',
  'longitude',
  'rate',
  'category',
  'description',
  'mobileNumber',
  'workingHours',
]) {}

export class CreateShopRequest extends IntersectionType(
  CreateShopProp,
  ShopDto,
) {
  @ApiProperty({ example: 'Shop Name', type: String, name: 'name' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  name: string;

  @ApiProperty({ example: 'Description', type: String, name: 'description' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(500)
  description: string;

  @ApiProperty({
    description: 'Phone number with country code',
    example: '+966501234567',
    type: String,
    name: 'mobile_number',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  mobileNumber: string;

  @ApiProperty({
    example: '10:00 AM - 10:00 PM',
    type: String,
    name: 'working_hours',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  workingHours: string;

  @ApiProperty({
    example: 'Shop Category',
    type: String,
    name: 'category',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  category: string;

  @ApiProperty({
    example: '3.9',
    type: Number,
    name: 'rate',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(RATE_VALIDATOR.pattern, RATE_VALIDATOR.options)
  rate: number;

  @ApiProperty({
    example: '24.6192',
    type: Number,
    name: 'latitude',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(LATITUDE_VALIDATOR.pattern, LATITUDE_VALIDATOR.options)
  latitude: string;

  @ApiProperty({
    example: '-78.3716',
    type: Number,
    name: 'longitude',
  })
  @IsNotEmpty()
  @IsString()
  @Matches(LONGITUDE_VALIDATOR.pattern, LONGITUDE_VALIDATOR.options)
  longitude: string;
}
