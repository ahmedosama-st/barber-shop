import { IsUUID } from 'class-validator';
import { UUID } from '@common/types/uuid.type';

export class InvoiceBreakdownRequestDto {
  @IsUUID('4')
  branchId: UUID;
}

class InvoiceBreakdownResponseDto {
  invoiceTotal: number;
  invoiceId: string;
  ourCommission: number;
  ourNetCommission: number;
  vatOnOurCommission: number;
  totalVAT: number;
  vatOnMerchant: number;
  myFatoorahFee: number;
  transferFee: number;
  netMerchantAmount: number;
}

export type InvoiceBreakdownResponse = {
  invoices: InvoiceBreakdownResponseDto[];
  branchTotalIncome: number;
  totalVAT: number;
  branchTotalVAT: number;
  branchTotalEarnings: number;
  ourTotalShare: number;
  totalPaymentGatewayFees: number;
};
