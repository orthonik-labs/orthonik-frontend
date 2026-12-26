/** Demo data, saved in this browser's localStorage. Nothing here is real. */
import type { Currency, Transaction, TxType, Wallet } from '../../types'
import { fromUnits, toUnits } from '../../lib/money'
import { newId } from '../../lib/utils'

export const DEMO_LOGIN = { email: 'demo@orthonik.test', password: 'DemoPass123' }

export interface MockUser {
  id: string; fullName: string; email: string; passwordHash: string
}
export interface MockDb {
  users: MockUser[]
  wallets: Array<Wallet & { userId: string }>
  transactions: Array<Transaction & { userId: string; balanceAfter: string }>
  idempotency: Record<string, { hash: string; transactionId: string }>
}

// Placeholder values; in API mode limits come from GET /limits.
export const LIMITS: Record<Currency, { perTransaction: string; daily: string }> = {
  BDT: { perTransaction: '25000', daily: '50000' },
  USD: { perTransaction: '250', daily: '500' },
}

/** Demo only, NOT secure hashing: avoids keeping typed passwords as plain text. */
export function weakHash(text: string): string {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(16)
}

export const DEMO_RECIPIENTS = [
  { name: 'Ahmed (BDT)', walletId: '7b1f0c2a-1111-4a6e-9c1d-000000000001', currency: 'BDT' as Currency },
  { name: 'Rahim (BDT)', walletId: '7b1f0c2a-2222-4a6e-9c1d-000000000002', currency: 'BDT' as Currency },
  { name: 'Farhan (USD)', walletId: '7b1f0c2a-3333-4a6e-9c1d-000000000003', currency: 'USD' as Currency },
]

function seed(): MockDb {
  const userId = 'demo-user'
  const bdt = 'a3c9e1d4-0b7f-4c55-9a21-5d8f00000bd7'
  const usd = 'c81d52aa-6f30-41b9-8e47-2a9b0000005d'
  const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

  const rows: Array<[string, TxType, 'IN' | 'OUT', string, string, number, string?]> = [
    [bdt, 'TOP_UP', 'IN', '25000', '25000', 26],
    [bdt, 'TOP_UP', 'IN', '25000', '50000', 24],
    [usd, 'TOP_UP', 'IN', '250', '250', 20],
    [bdt, 'TOP_UP', 'IN', '25000', '75000', 18],
    [bdt, 'TOP_UP', 'IN', '14950', '89950', 12],
    [bdt, 'TRANSFER', 'OUT', '3000', '86950', 5, DEMO_RECIPIENTS[0]!.walletId],
    [usd, 'WITHDRAWAL', 'OUT', '9.50', '240.50', 4],
    [bdt, 'WITHDRAWAL', 'OUT', '3000', '83950', 0.003],
    [bdt, 'TRANSFER', 'OUT', '1000', '82950', 0.002, DEMO_RECIPIENTS[1]!.walletId],
    [bdt, 'TRANSFER', 'IN', '2500', '85450', 0.001, DEMO_RECIPIENTS[0]!.walletId],
  ]

  return {
    users: [{ id: userId, fullName: 'Md. Sakib Hosen', email: DEMO_LOGIN.email, passwordHash: weakHash(DEMO_LOGIN.password) }],
    wallets: [
      { id: bdt, userId, currency: 'BDT', balance: '85450.0000' },
      { id: usd, userId, currency: 'USD', balance: '240.5000' },
    ],
    transactions: rows.map(([walletId, type, direction, amount, balanceAfter, age, other]) => ({
      id: newId(), userId, walletId, type, direction,
      amount: fromUnits(toUnits(amount)), balanceAfter: fromUnits(toUnits(balanceAfter)),
      currency: walletId === usd ? 'USD' : 'BDT', status: 'COMPLETED',
      createdAt: daysAgo(age), counterpartyWalletId: other,
    })),
    idempotency: {},
  }
}

const KEY = 'orthonik.mock.v1'
let memory: MockDb | null = null

export function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as MockDb
  } catch { /* storage blocked or corrupt: fall back to memory */ }
  return (memory ??= seed())
}

export function saveDb(db: MockDb) {
  memory = db
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* memory only */ }
}

export function resetDb() {
  memory = null
  try { localStorage.removeItem(KEY) } catch { /* nothing stored */ }
}
