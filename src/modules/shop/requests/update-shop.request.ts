import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  LATITUDE_VALIDATOR,
  LONGITUDE_VALIDATOR,
  MOBILE_NUMBER_VALIDATOR,
  RATE_VALIDATOR,
  WORKING_HOURS_VALIDATOR,
} from '@common/constants';

class UpdateShopProp extends PickType(ShopDto, [
  'rate',
  'category',
  'description',
  'mobileNumber',
]) {}

export class UpdateShopRequest extends IntersectionType(
  UpdateShopProp,
  ShopDto,
) {
  @ApiProperty({ example: 'Description', type: String, name: 'description' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description: string;

  @ApiProperty({
    example: '+966501234567',
    type: String,
    name: 'mobileNumber',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  mobileNumber: string;

  @ApiProperty({
    example: '08:00',
    type: String,
    name: 'start_time',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  startTime: string;

  @ApiProperty({
    example: '20:00',
    type: String,
    name: 'end_time',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(WORKING_HOURS_VALIDATOR.pattern, WORKING_HOURS_VALIDATOR.options)
  endTime: string;

  @ApiProperty({
    example: 'Shop Category',
    type: String,
    name: 'category',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  category: string;

  @ApiProperty({
    example: '3.9',
    type: String,
    name: 'rate',
  })
  @IsOptional()
  @IsString()
  @Matches(RATE_VALIDATOR.pattern, RATE_VALIDATOR.options)
  rate: number;

  @ApiProperty({
    example: '24.6192',
    type: Number,
    name: 'latitude',
  })
  @IsOptional()
  @IsString()
  @Matches(LATITUDE_VALIDATOR.pattern, LATITUDE_VALIDATOR.options)
  latitude: string;

  @ApiProperty({
    example: '-78.3716',
    type: Number,
    name: 'longitude',
  })
  @IsOptional()
  @IsString()
  @Matches(LONGITUDE_VALIDATOR.pattern, LONGITUDE_VALIDATOR.options)
  longitude: string;
}
