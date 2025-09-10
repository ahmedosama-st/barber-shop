import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CustomerSatisfactionResponse {
  @ApiProperty({
    description: 'Customer satisfaction breakdown by rating levels',
    example: {
      excellent: 45,
      veryGood: 32,
      good: 18,
      acceptable: 5,
    },
  })
  @Expose()
  customerSatisfaction: {
    excellent: number;
    veryGood: number;
    good: number;
    acceptable: number;
  };
}
