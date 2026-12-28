import { api } from '../lib/api'
import type { Currency, Wallet } from '../types'
import type { Services } from './contract'

/** Mirrors the backend WalletResponse. */
interface WalletDto {
  id: string
  currency: Currency
  balance: string
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED'
  createdAt: string
  updatedAt: string
}

/** Mirrors the backend PageResponse. */
interface PageDto<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

const toWallet = ({ id, currency, balance, status }: WalletDto): Wallet => ({ id, currency, balance, status })

export const httpWallets: Services['wallets'] = {
  // One wallet per currency (BDT, USD), so a single page always holds them all.
  list: async () => {
    const { data } = await api.get<PageDto<WalletDto>>('/wallets', { params: { sort: 'createdAt,asc' } })
    return data.content.map(toWallet)
  },

  get: async (id) => {
    const { data } = await api.get<WalletDto>(`/wallets/${encodeURIComponent(id)}`)
    return toWallet(data)
  },

  create: async (currency) => {
    const { data } = await api.post<WalletDto>('/wallets', { currency })
    return toWallet(data)
  },
}