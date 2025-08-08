import { IsOptional, IsString } from 'class-validator';

export class GetCustomerSatisfactionRequest {
  @IsOptional()
  @IsString()
  range?: string = 'monthly';
}
