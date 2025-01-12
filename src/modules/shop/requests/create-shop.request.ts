import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MOBILE_NUMBER_VALIDATOR, RATE_VALIDATOR } from '@common/constants';

class CreateShopProp extends PickType(ShopDto, [
  'name',
  'rate',
  'category',
  'description',
  'mobileNumber',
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
}
