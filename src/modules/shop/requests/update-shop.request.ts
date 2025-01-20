import { IntersectionType, PickType } from '@nestjs/mapped-types';
import { ShopDto } from '@modules/shop/dtos/shop.dto';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RATE_VALIDATOR } from '@common/constants';

class UpdateShopProp extends PickType(ShopDto, [
  'rate',
  'category',
  'description',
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
}
