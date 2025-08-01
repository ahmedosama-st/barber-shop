export interface DailySummaryTransaction {
  customer_name: string;
  service_name: string;
  time: string;
  amount: number;
}

export interface DailySummaryItem {
  date: string;
  day: string;
  total_transactions: number;
  total_amount: number;
  transactions: DailySummaryTransaction[];
}

export interface DailySummaryResponse {
  data: DailySummaryItem[];
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}
