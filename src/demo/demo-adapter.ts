/**
 * Demo mode only: an in-browser stand-in for the backend, plugged into Axios as
 * an adapter so the rest of the app is identical in both modes. It imitates the
 * ASSUMED contracts. It is not the backend and its limits are made-up samples.
 */
import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { fromUnits, isValidAmount, toUnits } from '@/lib/money';
import type { Currency, Direction, Limit, Transaction, TransactionType, User, Wallet } from '@/types';
import { CURRENCIES, TRANSACTION_TYPES } from '@/types';

interface DemoState {
  signedIn: boolean;
  user: User;
  wallets: Wallet[];
  transactions: Transaction[];
  keys: Record<string, { fingerprint: string; response: Transaction }>;
}

const STORE = 'orthonik.demo.v1';
const PER_TX: Record<Currency, string> = { BDT: '25000.0000', USD: '500.0000' };
const DAILY: Record<Currency, string> = { BDT: '100000.0000', USD: '2000.0000' };

function seed(): DemoState {
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const tx = (
    n: number, type: TransactionType, direction: Direction, currency: Currency,
    amount: string, days: number, counterparty?: string,
  ): Transaction => ({
    id: `demo-txn-${String(n).padStart(4, '0')}`,
    type, direction, currency, amount, counterparty, status: 'COMPLETED', createdAt: ago(days),
  });
  return {
    signedIn: false,
    user: { id: 'demo-user', email: 'demo@orthonik.test', fullName: 'Demo User', status: 'ACTIVE' },
    wallets: [
      { id: 'demo-bdt', currency: 'BDT', balance: '48250.5000', status: 'ACTIVE', createdAt: ago(90) },
      { id: 'demo-usd', currency: 'USD', balance: '640.0000', status: 'ACTIVE', createdAt: ago(60) },
    ],
    transactions: [
      tx(12, 'TRANSFER', 'DEBIT', 'BDT', '1200.0000', 0.05, 'nadia@example.com'),
      tx(11, 'TOP_UP', 'CREDIT', 'BDT', '5000.0000', 1),
      tx(10, 'TRANSFER', 'CREDIT', 'BDT', '3450.5000', 2, 'rafi@example.com'),
      tx(9, 'WITHDRAWAL', 'DEBIT', 'BDT', '8000.0000', 4),
      tx(8, 'TOP_UP', 'CREDIT', 'USD', '250.0000', 6),
      tx(7, 'TRANSFER', 'DEBIT', 'USD', '45.7500', 9, 'maria@example.com'),
      tx(6, 'TRANSFER', 'DEBIT', 'BDT', '650.0000', 12, 'tanvir@example.com'),
      tx(5, 'TOP_UP', 'CREDIT', 'BDT', '20000.0000', 18),
      tx(4, 'TRANSFER', 'CREDIT', 'USD', '120.0000', 25, 'alex@example.com'),
      tx(3, 'WITHDRAWAL', 'DEBIT', 'USD', '100.0000', 33),
      tx(2, 'TRANSFER', 'DEBIT', 'BDT', '2500.0000', 41, 'nadia@example.com'),
      tx(1, 'TOP_UP', 'CREDIT', 'BDT', '32000.0000', 55),
    ],
    keys: {},
  };
}

function load(): DemoState {
  try {
    const raw = sessionStorage.getItem(STORE);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    /* storage unavailable or corrupt: start fresh */
  }
  return seed();
}

let state = load();

function save(): void {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    /* keep working in memory */
  }
}

export function resetDemoData(): void {
  state = { ...seed(), signedIn: state.signedIn, user: state.user };
  save();
}

class Rejection {
  constructor(readonly status: number, readonly code: string, readonly message: string) {}
}

function limits(): Limit[] {
  const today = new Date().toDateString();
  return CURRENCIES.flatMap((currency) =>
    TRANSACTION_TYPES.map((type) => {
      const used = state.transactions
        .filter((t) => t.currency === currency && t.type === type && t.direction === (type === 'TOP_UP' ? 'CREDIT' : 'DEBIT'))
        .filter((t) => new Date(t.createdAt).toDateString() === today)
        .reduce((sum, t) => sum + toUnits(t.amount), 0n);
      const left = toUnits(DAILY[currency]) - used;
      return {
        currency, type,
        perTransactionLimit: PER_TX[currency],
        dailyLimit: DAILY[currency],
        used: fromUnits(used),
        remaining: fromUnits(left > 0n ? left : 0n),
      };
    }),
  );
}

interface MoneyBody { currency: Currency; amount: string; recipientEmail?: string }

function move(type: TransactionType, body: MoneyBody, key: string): Transaction {
  const fingerprint = JSON.stringify([type, body]);
  const stored = state.keys[key];
  if (stored) {
    if (stored.fingerprint !== fingerprint) throw new Rejection(422, 'IDEMPOTENCY_KEY_REUSED', 'This key was used for a different request.');
    return stored.response;
  }
  const wallet = state.wallets.find((w) => w.currency === body.currency);
  if (!wallet) throw new Rejection(404, 'WALLET_NOT_FOUND', 'Open a wallet in this currency first.');
  if (!isValidAmount(body.amount)) throw new Rejection(400, 'VALIDATION_ERROR', 'Enter a valid amount.');
  if (type === 'TRANSFER' && body.recipientEmail?.toLowerCase() === state.user.email.toLowerCase())
    throw new Rejection(422, 'SELF_TRANSFER', 'You cannot send money to yourself.');

  const amount = toUnits(body.amount);
  const credit = type === 'TOP_UP';
  if (!credit && amount > toUnits(wallet.balance)) throw new Rejection(422, 'INSUFFICIENT_FUNDS', 'Insufficient funds.');
  const limit = limits().find((l) => l.currency === body.currency && l.type === type)!;
  if (amount > toUnits(limit.perTransactionLimit)) throw new Rejection(422, 'TRANSACTION_LIMIT_EXCEEDED', 'Over the per-transaction limit.');
  if (amount > toUnits(limit.remaining)) throw new Rejection(422, 'DAILY_LIMIT_EXCEEDED', 'Over the daily limit.');

  wallet.balance = fromUnits(toUnits(wallet.balance) + (credit ? amount : -amount));
  const response: Transaction = {
    id: `demo-txn-${String(state.transactions.length + 1).padStart(4, '0')}`,
    type,
    status: 'COMPLETED',
    direction: credit ? 'CREDIT' : 'DEBIT',
    currency: body.currency,
    amount: fromUnits(amount),
    counterparty: body.recipientEmail,
    createdAt: new Date().toISOString(),
  };
  state.transactions.unshift(response);
  state.keys[key] = { fingerprint, response };
  return response;
}

type Params = Record<string, string | number | undefined>;

function filtered(p: Params): Transaction[] {
  return state.transactions.filter((t) => {
    const day = new Date(t.createdAt).toLocaleDateString('en-CA');
    return (
      (!p.currency || t.currency === p.currency) &&
      (!p.type || t.type === p.type) &&
      (!p.status || t.status === p.status) &&
      (!p.from || day >= String(p.from)) &&
      (!p.to || day <= String(p.to))
    );
  });
}

function paginate<T>(items: T[], p: Params) {
  const page = Number(p.page ?? 0);
  const size = Number(p.size ?? 20);
  return { content: items.slice(page * size, (page + 1) * size), page, totalPages: Math.ceil(items.length / size), totalElements: items.length };
}

function statement(p: Params): Blob {
  if (p.format !== 'CSV') throw new Rejection(501, 'DEMO_UNSUPPORTED', 'PDF statements are generated by the backend and are not available in demo mode. Use CSV.');
  const wallet = state.wallets.find((w) => w.currency === p.currency);
  if (!wallet) throw new Rejection(404, 'WALLET_NOT_FOUND', 'You have no wallet in this currency.');
  const signed = (t: Transaction) => (t.direction === 'CREDIT' ? 1n : -1n) * toUnits(t.amount);
  const all = [...state.transactions].filter((t) => t.currency === p.currency).reverse();
  let balance = toUnits(wallet.balance) - all.reduce((s, t) => s + signed(t), 0n);
  const inRange = new Set(filtered({ currency: p.currency, from: p.from, to: p.to }).map((t) => t.id));
  const rows: string[] = [];
  for (const t of all) {
    balance += signed(t);
    if (inRange.has(t.id)) rows.push([t.createdAt, t.id, t.type, t.direction, t.amount, fromUnits(balance)].join(','));
  }
  return new Blob([['DEMO SAMPLE DATA - NOT A REAL STATEMENT', 'date,id,type,direction,amount,balance', ...rows].join('\n')], { type: 'text/csv' });
}

function route(config: InternalAxiosRequestConfig): [number, unknown] {
  const method = (config.method ?? 'get').toUpperCase();
  const path = config.url ?? '';
  const body = (typeof config.data === 'string' ? JSON.parse(config.data) : {}) as Record<string, string>;
  const params = (config.params ?? {}) as Params;
  const at = `${method} ${path}`;

  if (at === 'POST /auth/register') {
    state = { ...seed(), user: { id: 'demo-user', email: body.email!, fullName: body.fullName!, status: 'ACTIVE' }, wallets: [], transactions: [] };
    return [201, {}];
  }
  if (at === 'POST /auth/login') {
    state.signedIn = true;
    if (body.email !== state.user.email) state.user = { ...state.user, email: body.email!, fullName: 'Demo User' };
    return [200, { accessToken: 'demo-access-token' }];
  }
  if (at === 'POST /auth/logout') {
    state.signedIn = false;
    return [204, null];
  }
  if (!state.signedIn) throw new Rejection(401, 'UNAUTHORIZED', 'Not signed in.');
  if (at === 'POST /auth/refresh') return [200, { accessToken: 'demo-access-token' }];
  if (at === 'GET /auth/me') return [200, state.user];
  if (at === 'GET /wallets') return [200, paginate(state.wallets, params)];
  if (at === 'POST /wallets') {
    const currency = body.currency as Currency;
    if (state.wallets.some((w) => w.currency === currency)) throw new Rejection(409, 'WALLET_ALREADY_EXISTS', 'You already have this wallet.');
    const wallet: Wallet = { id: `demo-${currency.toLowerCase()}`, currency, balance: '0.0000', status: 'ACTIVE', createdAt: new Date().toISOString() };
    state.wallets.push(wallet);
    return [201, wallet];
  }
  if (method === 'GET' && path.startsWith('/wallets/')) {
    const wallet = state.wallets.find((w) => w.id === path.slice('/wallets/'.length));
    if (!wallet) throw new Rejection(404, 'WALLET_NOT_FOUND', 'Wallet not found.');
    return [200, wallet];
  }
  const moves: Record<string, TransactionType> = { '/top-ups': 'TOP_UP', '/withdrawals': 'WITHDRAWAL', '/transfers': 'TRANSFER' };
  if (method === 'POST' && moves[path]) {
    const key = String(config.headers.get('Idempotency-Key') ?? '');
    if (!key) throw new Rejection(400, 'IDEMPOTENCY_KEY_REQUIRED', 'Idempotency-Key is required.');
    return [201, move(moves[path], body as unknown as MoneyBody, key)];
  }
  if (at === 'GET /limits') return [200, limits()];
  if (at === 'GET /transactions') return [200, paginate(filtered(params), params)];
  if (at === 'GET /statements') return [200, statement(params)];
  throw new Rejection(404, 'NOT_FOUND', 'Unknown demo route.');
}

export const demoAdapter: AxiosAdapter = async (config) => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const respond = (status: number, data: unknown): AxiosResponse => ({
    status, statusText: String(status), data, config,
    headers: config.url === '/statements'
      ? { 'content-disposition': `attachment; filename="orthonik-demo-statement.csv"` }
      : {},
  });
  try {
    const [status, data] = route(config);
    save();
    return respond(status, structuredClone(data));
  } catch (error) {
    if (!(error instanceof Rejection)) throw error;
    const response = respond(error.status, { code: error.code, message: error.message });
    throw new AxiosError(error.message, 'ERR_BAD_REQUEST', config, null, response);
  }
};
