/** In-browser imitation of the backend. Its rules mirror the README, not real code. */
import { format } from 'date-fns'
import { ApiError } from '../../lib/errors'
import { AMOUNT_PATTERN, fromUnits, toUnits } from '../../lib/money'
import { newId } from '../../lib/utils'
import { CURRENCIES, TX_TYPES, type Currency, type Transaction, type TxType, type User } from '../../types'
import type { Services } from '../contract'
import { DEMO_RECIPIENTS, LIMITS, loadDb, saveDb, weakHash, type MockDb, type MockUser } from './db'
import { buildStatement } from './statement'

const SESSION = 'orthonik.mock.session'
let sessionMemory: string | null = null
const session = {
  get: () => { try { return localStorage.getItem(SESSION) } catch { return sessionMemory } },
  set: (id: string | null) => {
    sessionMemory = id
    try { if (id) localStorage.setItem(SESSION, id); else localStorage.removeItem(SESSION) } catch { /* memory only */ }
  },
}

/** Demo control used in Settings to try the error and retry states. */
export const mockControls = { failNext: false, loseNextPayment: false, delayMs: 350 }

async function network() {
  await new Promise((resolve) => setTimeout(resolve, mockControls.delayMs))
}

function current(db: MockDb): MockUser {
  const user = db.users.find((u) => u.id === session.get())
  if (!user) throw new ApiError('SESSION_EXPIRED', undefined, 401)
  return user
}

const publicUser = ({ id, fullName, email }: MockUser): User => ({ id, fullName, email })

async function read<T>(run: (db: MockDb, user: MockUser) => T): Promise<T> {
  await network()
  if (mockControls.failNext) {
    mockControls.failNext = false
    throw new ApiError('NETWORK_ERROR')
  }
  const db = loadDb()
  return run(db, current(db))
}

const dhakaDay = (date: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(date)

function usedToday(db: MockDb, userId: string, currency: Currency, type: TxType): bigint {
  const today = dhakaDay(new Date())
  return db.transactions
    .filter((t) => t.userId === userId && t.currency === currency && t.type === type && t.direction === (type === 'TOP_UP' ? 'IN' : 'OUT'))
    .filter((t) => dhakaDay(new Date(t.createdAt)) === today)
    .reduce((sum, t) => sum + toUnits(t.amount), 0n)
}

interface Movement { type: TxType; walletId: string; amount: string; recipientWalletId?: string }

/** All checks happen before any change, so a rejected request leaves no trace. */
async function move(movement: Movement, key: string): Promise<Transaction> {
  await network()
  const db = loadDb()
  const user = current(db)
  const hash = JSON.stringify([movement.type, movement.walletId, movement.amount, movement.recipientWalletId ?? ''])
  const scoped = `${user.id}:${key}`
  const stored = db.idempotency[scoped]
  if (stored) {
    if (stored.hash !== hash) throw new ApiError('IDEMPOTENCY_CONFLICT', undefined, 409)
    return db.transactions.find((t) => t.id === stored.transactionId)!
  }

  if (!AMOUNT_PATTERN.test(movement.amount) || toUnits(movement.amount) <= 0n) throw new ApiError('VALIDATION_ERROR')
  const wallet = db.wallets.find((w) => w.id === movement.walletId && w.userId === user.id)
  if (!wallet) throw new ApiError('WALLET_NOT_FOUND')

  const recipient = db.wallets.find((w) => w.id === movement.recipientWalletId)
  if (movement.type === 'TRANSFER') {
    const external = DEMO_RECIPIENTS.find((r) => r.walletId === movement.recipientWalletId)
    const target = recipient ?? external
    if (movement.recipientWalletId === wallet.id) throw new ApiError('SAME_WALLET')
    if (!target) throw new ApiError('RECIPIENT_NOT_FOUND')
    if (target.currency !== wallet.currency) throw new ApiError('CURRENCY_MISMATCH')
  }

  const amount = toUnits(movement.amount)
  const incoming = movement.type === 'TOP_UP'
  if (!incoming && amount > toUnits(wallet.balance)) throw new ApiError('INSUFFICIENT_FUNDS')
  const limit = LIMITS[wallet.currency]
  if (amount > toUnits(limit.perTransaction)) throw new ApiError('PER_TRANSACTION_LIMIT_EXCEEDED')
  if (usedToday(db, user.id, wallet.currency, movement.type) + amount > toUnits(limit.daily)) throw new ApiError('DAILY_LIMIT_EXCEEDED')

  wallet.balance = fromUnits(toUnits(wallet.balance) + (incoming ? amount : -amount))
  const transaction = {
    id: newId(), userId: user.id, walletId: wallet.id, type: movement.type,
    direction: incoming ? ('IN' as const) : ('OUT' as const),
    amount: fromUnits(amount), currency: wallet.currency, status: 'COMPLETED' as const,
    createdAt: new Date().toISOString(), counterpartyWalletId: movement.recipientWalletId,
    balanceAfter: wallet.balance,
  }
  db.transactions.push(transaction)
  if (recipient) {
    recipient.balance = fromUnits(toUnits(recipient.balance) + amount)
    db.transactions.push({ ...transaction, id: newId(), userId: recipient.userId, walletId: recipient.id, direction: 'IN', counterpartyWalletId: wallet.id, balanceAfter: recipient.balance })
  }
  db.idempotency[scoped] = { hash, transactionId: transaction.id }
  saveDb(db)

  // Simulates a lost response AFTER the money moved: the case idempotency protects.
  if (mockControls.loseNextPayment) {
    mockControls.loseNextPayment = false
    throw new ApiError('NETWORK_ERROR')
  }
  return transaction
}

export const mockServices: Services = {
  auth: {
    async register({ fullName, email, password }) {
      await network()
      const db = loadDb()
      const normalised = email.trim().toLowerCase()
      if (db.users.some((u) => u.email === normalised)) throw new ApiError('EMAIL_TAKEN', undefined, 409)
      db.users.push({ id: newId(), fullName: fullName.trim(), email: normalised, passwordHash: weakHash(password) })
      saveDb(db)
    },
    async login({ email, password }) {
      await network()
      const user = loadDb().users.find((u) => u.email === email.trim().toLowerCase())
      if (!user || user.passwordHash !== weakHash(password)) throw new ApiError('INVALID_CREDENTIALS', undefined, 401)
      session.set(user.id)
      return publicUser(user)
    },
    async restore() {
      const user = loadDb().users.find((u) => u.id === session.get())
      return user ? publicUser(user) : null
    },
    async logout() { session.set(null) },
  },
  wallets: {
    list: () => read((db, user) => db.wallets.filter((w) => w.userId === user.id)),
    get: (id) => read((db, user) => {
      const wallet = db.wallets.find((w) => w.id === id && w.userId === user.id)
      if (!wallet) throw new ApiError('WALLET_NOT_FOUND', undefined, 404)
      return wallet
    }),
    async create(currency) {
      await network()
      const db = loadDb()
      const user = current(db)
      if (!CURRENCIES.includes(currency)) throw new ApiError('VALIDATION_ERROR')
      if (db.wallets.some((w) => w.userId === user.id && w.currency === currency)) throw new ApiError('WALLET_EXISTS', undefined, 409)
      const wallet = { id: newId(), userId: user.id, currency, balance: '0.0000' }
      db.wallets.push(wallet)
      saveDb(db)
      return wallet
    },
  },
  money: {
    topUp: (input, key) => move({ type: 'TOP_UP', ...input }, key),
    withdraw: (input, key) => move({ type: 'WITHDRAWAL', ...input }, key),
    transfer: (input, key) => move({ type: 'TRANSFER', ...input }, key),
  },
  limits: {
    list: () => read((db, user) => CURRENCIES.flatMap((currency) => TX_TYPES.map((type) => {
      const used = usedToday(db, user.id, currency, type)
      const left = toUnits(LIMITS[currency].daily) - used
      return { currency, type, ...LIMITS[currency], used: fromUnits(used), remaining: fromUnits(left > 0n ? left : 0n) }
    }))),
  },
  transactions: {
    list: (f) => read((db, user) => {
      const all = db.transactions
        .filter((t) => t.userId === user.id)
        .filter((t) => (!f.type || t.type === f.type) && (!f.currency || t.currency === f.currency) && (!f.status || t.status === f.status))
        .filter((t) => {
          const day = format(new Date(t.createdAt), 'yyyy-MM-dd')
          return (!f.from || day >= f.from) && (!f.to || day <= f.to)
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return {
        items: all.slice(f.page * f.size, (f.page + 1) * f.size),
        page: f.page,
        totalPages: Math.max(1, Math.ceil(all.length / f.size)),
        totalItems: all.length,
      }
    }),
  },
  statements: {
    download: (input) => read((db, user) => buildStatement(db, user.id, input)),
  },
}
