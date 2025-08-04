import { BookingStatusEnum } from '@modules/booking/enums/booking-status.enum';

export interface TransactionDetails {
  id: string;
  customerName: string;
  serviceName: string;
  serviceDuration: number;
  startTime: string;
  endTime: string;
  amount: number;
  paymentMethod: string;
  staffMemberName: string;
  status: BookingStatusEnum;
}

export interface DailyTransactionsResponse {
  date: string; // Hijri format (YYYY-MM-DD)
  dayName: string; // Day name in Arabic
  totalTransactions: number;
  totalAmount: number;
  transactions: TransactionDetails[];
}
