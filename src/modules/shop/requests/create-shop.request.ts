import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR,
  MOBILE_NUMBER_VALIDATOR,
  RATE_VALIDATOR,
} from '@common/constants';

class CreateShopProp extends PickType(ShopDto, [
  'name',
  'rate',
  'category',
  'description',
  'countryCode',
  'phoneNumber',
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
    description: 'Country code',
    examples: ['+966', '+1', '+20', '+44'],
    type: Array<string>,
    name: 'countryCode',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  @Matches(
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.pattern,
    MOBILE_NUMBER_COUNTRY_CODE_VALIDATOR.options,
  )
  countryCode: string;

  @ApiProperty({
    description: 'Phone number with country code',
    examples: [
      '+966501234567',
      '+12025550199',
      '+442071838750',
      '+201234567890',
    ],
    type: Array<string>,
    name: 'phoneNumber',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  @Matches(MOBILE_NUMBER_VALIDATOR.pattern, MOBILE_NUMBER_VALIDATOR.options)
  phoneNumber: string;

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
