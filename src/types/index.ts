/**
 * Frontend view models. The HTTP adapters map backend DTOs into these shapes.
 * Money is always a decimal string.
 */
export const CURRENCIES = ['BDT', 'USD'] as const
export type Currency = (typeof CURRENCIES)[number]

export const TX_TYPES = ['TOP_UP', 'WITHDRAWAL', 'TRANSFER'] as const
export type TxType = (typeof TX_TYPES)[number]

export type TxStatus = 'COMPLETED'
export type Direction = 'IN' | 'OUT'

export interface User { id: string; fullName: string; email: string }
export interface Wallet { id: string; currency: Currency; balance: string; status?: 'ACTIVE' | 'FROZEN' | 'CLOSED' }

export interface Transaction {
  id: string
  walletId?: string // not returned by GET /transactions
  type: TxType
  direction: Direction
  amount: string
  currency: Currency
  status: TxStatus
  createdAt: string
  counterpartyWalletId?: string // mock only
  counterparty?: { fullName: string; email: string }
}

export interface Limit {
  currency: Currency
  type: TxType
  perTransaction: string
  daily: string
  used: string
  remaining: string
}

export interface Page<T> { items: T[]; page: number; totalPages: number; totalItems: number }

export interface TransactionFilters {
  page: number
  size: number
  type?: TxType
  currency?: Currency
  status?: TxStatus
  from?: string
  to?: string
}

export interface RegisterInput { fullName: string; email: string; password: string }
export interface LoginInput { email: string; password: string }
export interface AmountInput { walletId: string; amount: string }
export interface TransferInput extends AmountInput { recipientWalletId: string }

export interface StatementInput { currency: Currency; from: string; to: string; format: 'csv' | 'pdf' }
export interface FileResult { blob: Blob; filename: string }