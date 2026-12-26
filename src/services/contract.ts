/** Everything the UI needs from a backend. Mock and HTTP adapters both implement it. */
import type {
  AmountInput, Currency, FileResult, Limit, LoginInput, Page, RegisterInput,
  StatementInput, Transaction, TransactionFilters, TransferInput, User, Wallet,
} from '../types'

export interface Services {
  auth: {
    register(input: RegisterInput): Promise<void> // POST /auth/register
    login(input: LoginInput): Promise<User> // POST /auth/login, then GET /auth/me
    restore(): Promise<User | null> // POST /auth/refresh, then GET /auth/me
    logout(): Promise<void> // POST /auth/logout
  }
  wallets: {
    list(): Promise<Wallet[]> // GET /wallets (paginated on the server)
    get(id: string): Promise<Wallet> // GET /wallets/{id}
    create(currency: Currency): Promise<Wallet> // POST /wallets
  }
  money: {
    topUp(input: AmountInput, idempotencyKey: string): Promise<Transaction> // POST /top-ups
    withdraw(input: AmountInput, idempotencyKey: string): Promise<Transaction> // POST /withdrawals
    transfer(input: TransferInput, idempotencyKey: string): Promise<Transaction> // POST /transfers
  }
  limits: { list(): Promise<Limit[]> } // GET /limits
  transactions: { list(filters: TransactionFilters): Promise<Page<Transaction>> } // GET /transactions
  statements: { download(input: StatementInput): Promise<FileResult> } // GET /statements
}
