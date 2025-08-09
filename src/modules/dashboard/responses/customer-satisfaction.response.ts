import { Expose } from 'class-transformer';

export class CustomerSatisfactionResponse {
  @Expose()
  customerSatisfaction: {
    excellent: number;
    veryGood: number;
    good: number;
    acceptable: number;
  };
}
