class Invoice {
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
  invoices: Invoice[];
  branchTotalIncome: number;
  totalVAT: number;
  branchTotalVAT: number;
  branchTotalEarnings: number;
  ourTotalShare: number;
  totalPaymentGatewayFees: number;
};
