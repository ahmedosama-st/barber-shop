import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RejectRedemptionRequest {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  rejectionReason: string;
}
