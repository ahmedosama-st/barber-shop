import { IsNotEmpty, IsString, Matches, MaxLength, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { RATE_VALIDATOR } from '@common/constants';
import { UUID } from '@common/types/uuid.type';

export class CreateShopRequest {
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
    example: '8a3fa390-9b1c-4c5f-b40e-86f283c2d6c1',
    type: String,
    name: 'categoryId',
    description: 'Category ID for the shop'
  })
  @IsNotEmpty()
  @IsUUID()
  categoryId: UUID;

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
    example: 'ABC Company Ltd',
    type: String,
    name: 'company_name',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  company_name: string;

  @ApiProperty({
    example: '1234567890',
    type: String,
    name: 'commercial_registration_number',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  commercial_registration_number: string;

  @ApiProperty({
    example: 'SA1234567890123456789012',
    type: String,
    name: 'iban',
  })
  @IsNotEmpty()
  @IsString()
  @MaxLength(34)
  iban: string;
}
