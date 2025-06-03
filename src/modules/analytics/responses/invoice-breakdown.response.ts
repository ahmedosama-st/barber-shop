interface Invoice {
  invoiceTotal: number;
  invoiceId: string;
  ourCommission: number;
  vatOnOurCommission: number;
  ourNetCommission: number;
  totalVAT: number;
  vatOnMerchant: number;
  myFatoorahFee: number;
  transferFee: number;
  netMerchantAmount: number;
}

interface Invoices {
  [date: string]: Invoice[];
}

export interface InvoiceBreakdownResponse {
  invoices: Invoices;
  branchTotalIncome: number;
  totalVAT: number;
  branchTotalVAT: number;
  branchTotalEarnings: number;
  ourTotalShare: number;
  totalPaymentGatewayFees: number;
}
