/**
 * Frontend domain types. UNVERIFIED against the backend: the README does not
 * publish DTOs. See BACKEND_INTEGRATION.md before connecting.
 */
export const CURRENCIES = ['BDT', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const TRANSACTION_TYPES = ['TOP_UP', 'WITHDRAWAL', 'TRANSFER'] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TRANSACTION_STATUSES = ['COMPLETED', 'PENDING', 'FAILED'] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export type Direction = 'CREDIT' | 'DEBIT';

export interface User {
  id: string;
  email: string;
  fullName: string;
  status?: string;
}

export interface Wallet {
  id: string;
  currency: Currency;
  /** Decimal string. Never convert to number. */
  balance: string;
  status?: string;
  createdAt?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  direction: Direction;
  currency: Currency;
  amount: string;
  counterparty?: string;
  createdAt: string;
}

export interface Limit {
  currency: Currency;
  type: TransactionType;
  perTransactionLimit: string;
  dailyLimit: string;
  used: string;
  remaining: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
}
