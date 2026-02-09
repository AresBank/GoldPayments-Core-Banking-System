
export interface User {
  id: string;
  phone: string;
  name: string;
  clabe: string;
  balance: number;
  createdAt: string;
  limits: Limits;
}

export interface Limits {
  daily: number;
  perTransaction: number;
}

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  TRANSFER_OUT = 'TRANSFER_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
  LOAN = 'LOAN',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  description: string;
  from?: string;
  to?: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
}

export interface VirtualCard {
  id: string;
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  createdAt: string;
}
