import { UUID } from '@common/types/uuid.type';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CalculatePriceRequest {
  @ApiProperty({
    description: 'List of service IDs',
    type: [String],
    format: 'uuid',
    isArray: true,
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '123e4567-e89b-12d3-a456-426614174001',
    ],
  })
  @IsArray()
  @IsNotEmpty()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  serviceIds: UUID[];

  @ApiProperty({
    description: 'Optional promo code',
    type: 'string',
    required: false,
    example: 'SUMMER10',
  })
  @IsString()
  @IsOptional()
  promoCode?: string;

  @ApiProperty({
    description: 'Optional points to redeem (in points, not monetary value)',
    type: 'number',
    required: false,
    example: 200,
    minimum: 100,
  })
  @IsNumber()
  @Min(100)
  @IsOptional()
  pointsToRedeem?: number;

  @ApiProperty({
    description: 'Customer ID (required if using points)',
    type: 'string',
    format: 'uuid',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  customerId?: UUID;
}
