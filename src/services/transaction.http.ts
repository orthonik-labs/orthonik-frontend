import { api, idempotencyHeader } from '../lib/api'
import { ApiError } from '../lib/errors'
import type { Currency, Transaction, TxStatus, TxType } from '../types'
import type { Services } from './contract'

// The backend also declares FEE and REFUND, but nothing creates them yet.
type TypeDto = 'TOPUP' | 'WITHDRAWAL' | 'TRANSFER' | 'FEE' | 'REFUND'

/** Mirrors TransactionResponse (top-up, withdrawal, transfer). */
interface TransactionDto {
  id: string
  type: TypeDto
  status: TxStatus
  amount: string
  currency: Currency
  reference: string
  createdAt: string
}

/** Mirrors TransactionHistoryItemResponse. */
interface HistoryItemDto extends TransactionDto {
  description: string
  direction: 'DEBIT' | 'CREDIT'
  counterparty: { fullName: string; email: string } | null
}

interface PageDto<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number }

interface LimitsDto {
  resetsAt: string
  limits: Array<{ currency: Currency; type: TypeDto; perTransaction: string; dailyLimit: string; usedToday: string; remainingToday: string }>
}

function fromType(type: TypeDto): TxType {
  if (type === 'TOPUP') return 'TOP_UP'
  if (type === 'WITHDRAWAL' || type === 'TRANSFER') return type
  throw new ApiError('UNKNOWN', `Unsupported transaction type: ${type}`)
}

const toType = (type?: TxType) => (type === 'TOP_UP' ? 'TOPUP' : type)

/** The response has no wallet or direction, so both come from the request that was sent. */
const toTransaction = (dto: TransactionDto, walletId: string): Transaction => ({
  id: dto.id,
  walletId,
  type: fromType(dto.type),
  direction: dto.type === 'TOPUP' ? 'IN' : 'OUT',
  amount: dto.amount,
  currency: dto.currency,
  status: dto.status,
  createdAt: dto.createdAt,
})

const fromHistory = (dto: HistoryItemDto): Transaction => ({
  id: dto.id,
  type: fromType(dto.type),
  direction: dto.direction === 'CREDIT' ? 'IN' : 'OUT',
  amount: dto.amount,
  currency: dto.currency,
  status: dto.status,
  createdAt: dto.createdAt,
  counterparty: dto.counterparty ?? undefined,
})

export const httpMoney: Services['money'] = {
  topUp: async ({ walletId, amount }, key) => {
    const { data } = await api.post<TransactionDto>('/top-ups', { walletId, amount }, idempotencyHeader(key))
    return toTransaction(data, walletId)
  },
  withdraw: async ({ walletId, amount }, key) => {
    const { data } = await api.post<TransactionDto>('/withdrawals', { walletId, amount }, idempotencyHeader(key))
    return toTransaction(data, walletId)
  },
  transfer: async ({ walletId, recipientWalletId, amount }, key) => {
    const body = { sourceWalletId: walletId, destinationWalletId: recipientWalletId, amount }
    const { data } = await api.post<TransactionDto>('/transfers', body, idempotencyHeader(key))
    return toTransaction(data, walletId)
  },
}

export const httpLimits: Services['limits'] = {
  list: async () => {
    const { data } = await api.get<LimitsDto>('/limits')
    return data.limits.map((l) => ({
      currency: l.currency,
      type: fromType(l.type),
      perTransaction: l.perTransaction,
      daily: l.dailyLimit,
      used: l.usedToday,
      remaining: l.remainingToday,
    }))
  },
}

export const httpTransactions: Services['transactions'] = {
  // from/to are yyyy-MM-dd; the backend reads them as Asia/Dhaka days.
  list: async ({ page, size, type, currency, status, from, to }) => {
    const { data } = await api.get<PageDto<HistoryItemDto>>('/transactions', {
      params: { page, size, type: toType(type), currency, status, from: from || undefined, to: to || undefined },
    })
    return {
      items: data.content.map(fromHistory),
      page: data.page,
      totalPages: Math.max(1, data.totalPages),
      totalItems: data.totalElements,
    }
  },
}

export const httpStatements: Services['statements'] = {
  download: async ({ currency, from, to, format }) => {
    const response = await api.get<Blob>('/statements', {
      params: { currency, from, to, format },
      responseType: 'blob',
      timeout: 60_000,
    })
    const header = String(response.headers['content-disposition'] ?? '')
    const filename = /filename="?([^";]+)"?/.exec(header)?.[1] ?? `statement-${currency}-${from}_${to}.${format}`
    return { blob: response.data, filename }
  },
}