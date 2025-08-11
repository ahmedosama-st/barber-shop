import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class VatDto {
  @ApiProperty({
    description: 'VAT rate (e.g., 0.15 for 15%)',
    type: 'number',
    example: 0.15,
  })
  @Expose()
  rate: number;

  @ApiProperty({
    description: 'Calculated VAT amount',
    type: 'number',
    example: 22.5,
  })
  @Expose()
  amount: number;
}

export class PromoDto {
  @ApiProperty({
    description: 'Promo code',
    type: 'string',
    example: 'SUMMER10',
  })
  @Expose()
  code: string;

  @ApiProperty({
    description: 'Discount type',
    type: 'string',
    enum: ['percentage', 'fixed'],
    example: 'percentage',
  })
  @Expose()
  discountType: 'percentage' | 'fixed';

  @ApiProperty({
    description: 'Discount value',
    type: 'number',
    example: 15,
  })
  @Expose()
  value: number;

  @ApiProperty({
    description: 'Promo description',
    type: 'string',
    example: '10% off services',
  })
  @Expose()
  description: string;
}

export class PointsDto {
  @ApiProperty({
    description: 'Points used',
    type: 'number',
    example: 200,
  })
  @Expose()
  used: number;

  @ApiProperty({
    description: 'Monetary value of used points',
    type: 'number',
    example: 2,
  })
  @Expose()
  value: number;

  @ApiProperty({
    description: 'Remaining points after redemption',
    type: 'number',
    example: 180,
  })
  @Expose()
  remaining: number;

  @ApiProperty({
    description: 'Points to money conversion rate',
    type: 'string',
    example: '100 points = $1',
  })
  @Expose()
  conversionRate: string;
}

export class BreakdownItemDto {
  @ApiProperty({
    description: 'Type of item',
    type: 'string',
    enum: ['service', 'discount', 'tax'],
    example: 'service',
  })
  @Expose()
  type: 'service' | 'discount' | 'tax';

  @ApiProperty({
    description: 'Name of the item',
    type: 'string',
    example: 'Haircut',
  })
  @Expose()
  name: string;

  @ApiProperty({
    description: 'Price (for services)',
    type: 'number',
    example: 100,
    required: false,
  })
  @Expose()
  price?: number;

  @ApiProperty({
    description: 'Value (for discounts/taxes, negative for discounts)',
    type: 'number',
    example: -15,
    required: false,
  })
  @Expose()
  value?: number;
}

export class CalculatePriceResponse {
  @ApiProperty({
    description: 'Sum of service prices',
    type: 'number',
    example: 150,
  })
  @Expose()
  subtotal: number;

  @ApiProperty({
    description: 'VAT details',
    type: VatDto,
  })
  @Expose()
  @Type(() => VatDto)
  vat: VatDto;

  @ApiProperty({
    description: 'Promo code details (if applied)',
    type: PromoDto,
    required: false,
  })
  @Expose()
  @Type(() => PromoDto)
  promo?: PromoDto;

  @ApiProperty({
    description: 'Points details (if redeemed)',
    type: PointsDto,
    required: false,
  })
  @Expose()
  @Type(() => PointsDto)
  points?: PointsDto;

  @ApiProperty({
    description: 'Final payable amount',
    type: 'number',
    example: 137.5,
  })
  @Expose()
  total: number;

  @ApiProperty({
    description: 'Detailed line items',
    type: [BreakdownItemDto],
  })
  @Expose()
  @Type(() => BreakdownItemDto)
  breakdown: BreakdownItemDto[];

  @ApiProperty({
    description: 'Currency code',
    type: 'string',
    example: 'USD',
  })
  @Expose()
  currency: string;

  @ApiProperty({
    description: 'Calculation timestamp',
    type: 'string',
    format: 'date-time',
    example: '2025-08-09T14:30:00Z',
  })
  @Expose()
  calculatedAt: string;
}
