import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RATE_VALIDATOR } from '@common/constants';

class CreateShopProp extends PickType(ShopDto, [
  'name',
  'rate',
  'category',
  'description',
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
