import { IsNumber, IsPositive, Min } from 'class-validator';

export class InvoiceBreakdownRequestDto {
  @IsNumber()
  @IsPositive()
  invoiceTotal: number;

  @IsNumber()
  @Min(0)
  commissionRate: number;

  @IsNumber()
  @Min(0)
  myFatoorahFee: number;

  @IsNumber()
  @Min(0)
  transferFee: number;
}

export class InvoiceBreakdownResponseDto {
  invoiceTotal: number;
  ourCommission: number;
  vatOnOurCommission: number;
  totalVAT: number;
  vatOnMerchant: number;
  myFatoorahFee: number;
  transferFee: number;
  netMerchantAmount: number;
}
