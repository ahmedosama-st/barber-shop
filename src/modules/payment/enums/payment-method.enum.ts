import { get, invert } from 'lodash';

export enum PaymentMethodEnum {
  QPay = 7, // QPay
  MADA = 6, // MADA
  KNET = 1, // KNET
  Apple_Pay = 11, // Apple Pay
  VISA_MASTER = 2, // VISA/MASTER
  STC_Pay = 14, // STC Pay
  UAE_Debit_Cards = 8, // UAE Debit Cards
  Visa_Master_Direct_3DS_Flow = 9, // Visa/Master Direct 3DS Flow
  Visa_Master_Direct = 20, // Visa/Master Direct
  AMEX = 3, // AMEX
  Apple_Pay_Mada = 25, // Apple Pay (Mada)
  GooglePay = 32, // GooglePay
  Benefit = 5, // Benefit
}

export const getPaymentMethodName = (method: PaymentMethodEnum): string => {
  return get(invert(PaymentMethodEnum), method, String(method));
};
