import { IsNotEmpty, IsNumber, IsPositive } from 'class-validator';

export class RedeemPointsRequest {
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  points: number;
}
