import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class VerifiedDiscountsDto {
  @ApiProperty({
    description: 'Monetary value discounted by promo code',
    type: 'number',
    example: 10,
    required: false,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  promoAmount?: number;

  @ApiProperty({
    description: 'Monetary value discounted by points',
    type: 'number',
    example: 20,
    required: false,
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  pointsAmount?: number;

  @ApiProperty({
    description: 'Optional reference to price calculation',
    type: 'string',
    example: 'calc_123',
    required: false,
  })
  @IsString()
  @IsOptional()
  calculationId?: string;
}
