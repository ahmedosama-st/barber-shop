import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

/**
 * DTO for storing a snapshot of price calculation details in the booking record
 */
export class PriceSnapshotDto {
  @ApiProperty({
    description: 'Sum of service prices before discounts',
    type: 'number',
    example: 100,
  })
  @Expose()
  subtotal: number;

  @ApiProperty({
    description: 'Discount amount from promo code',
    type: 'number',
    example: 10,
    required: false,
  })
  @Expose()
  promoDiscount?: number;

  @ApiProperty({
    description: 'Discount amount from points redemption',
    type: 'number',
    example: 20,
    required: false,
  })
  @Expose()
  pointsDiscount?: number;

  @ApiProperty({
    description: 'VAT amount',
    type: 'number',
    example: 10.5,
  })
  @Expose()
  vatAmount: number;

  @ApiProperty({
    description: 'VAT rate applied',
    type: 'number',
    example: 0.15,
  })
  @Expose()
  vatRate: number;

  @ApiProperty({
    description: 'Final price after all discounts and taxes',
    type: 'number',
    example: 70,
  })
  @Expose()
  finalPrice: number;

  @ApiProperty({
    description: 'ISO timestamp of when the price was calculated',
    type: 'string',
    format: 'date-time',
    example: '2025-08-09T14:30:00Z',
  })
  @Expose()
  calculatedAt: string;
}
