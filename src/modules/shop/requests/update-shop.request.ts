import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RATE_VALIDATOR } from '@common/constants';

export class UpdateShopRequest {
  @ApiProperty({ example: 'Shop Name', type: String, name: 'name' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name: string;



  @ApiProperty({ example: 'Description', type: String, name: 'description' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description: string;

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
