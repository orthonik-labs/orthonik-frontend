import { ArrowDownLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { formatMoney, percentUsed } from '../../lib/money'
import { cx, formatDate, TYPE_LABEL } from '../../lib/utils'
import type { Currency, Limit, Transaction, Wallet } from '../../types'

export function MoneyAmount({ value, currency, direction, className }: { value: string; currency: Currency; direction?: 'IN' | 'OUT'; className?: string }) {
  return (
    <span className={cx('money break-all', direction === 'IN' && 'text-success', direction === 'OUT' && 'text-error', className)}>
      {direction === 'IN' ? '+' : direction === 'OUT' ? '−' : ''}{formatMoney(value, currency)}
    </span>
  )
}

export const CurrencyBadge = ({ currency }: { currency: Currency }) => (
  <span className="rounded-input border border-line bg-ivory px-2 py-0.5 text-xs font-semibold text-charcoal">{currency}</span>
)

export const TransactionStatus = ({ status }: { status: Transaction['status'] }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
    <span className="size-1.5 rounded-full bg-success" aria-hidden />{status.charAt(0) + status.slice(1).toLowerCase()}
  </span>
)

export function txTitle(t: Transaction) {
  if (t.type !== 'TRANSFER') return TYPE_LABEL[t.type]
  return t.direction === 'IN' ? 'Money received' : 'Money sent'
}

export function TransactionList({ items }: { items: Transaction[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((t) => (
        <li key={t.id} className="flex items-center gap-3 py-3.5">
          <span className={cx('grid size-10 shrink-0 place-items-center rounded-full', t.direction === 'IN' ? 'bg-mint-soft text-success' : 'bg-peach text-charcoal')}>
            {t.direction === 'IN' ? <ArrowDownLeft className="size-4" aria-hidden /> : <ArrowUpRight className="size-4" aria-hidden />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{txTitle(t)}</p>
            <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">{formatDate(t.createdAt)} <TransactionStatus status={t.status} /></p>
          </div>
          <MoneyAmount value={t.amount} currency={t.currency} direction={t.direction} className="text-right text-sm font-semibold sm:text-base" />
          <span className="hidden sm:block"><CurrencyBadge currency={t.currency} /></span>
        </li>
      ))}
    </ul>
  )
}

export function WalletCard({ wallet }: { wallet: Wallet }) {
  return (
    <Link to={`/wallets/${wallet.id}`} className={cx('card group block transition-shadow hover:shadow-md', wallet.currency === 'BDT' ? 'card-mint' : 'card-peach')}>
      <div className="flex items-center justify-between">
        <span className="font-heading text-lg font-bold">{wallet.currency} Wallet</span>
        <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
      </div>
      <p className="mt-6 text-xs font-medium">Available balance</p>
      <MoneyAmount value={wallet.balance} currency={wallet.currency} className="text-2xl font-semibold sm:text-3xl" />
    </Link>
  )
}

export function AddWalletCard({ currency, onCreate, loading }: { currency: Currency; onCreate: () => void; loading: boolean }) {
  return (
    <button type="button" onClick={onCreate} disabled={loading} className="card flex min-h-36 flex-col items-center justify-center gap-2 border-dashed border-sage text-sm font-semibold hover:bg-mint-soft disabled:opacity-60">
      <Plus className="size-6" aria-hidden />
      {loading ? 'Opening wallet…' : `Open ${currency} wallet`}
    </button>
  )
}

export function DailyLimitIndicator({ limit }: { limit: Limit }) {
  const pct = percentUsed(limit.used, limit.daily)
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span className="font-medium">{TYPE_LABEL[limit.type]} · daily</span>
        <MoneyAmount value={limit.daily} currency={limit.currency} />
      </div>
      <div role="progressbar" aria-label={`${TYPE_LABEL[limit.type]} ${limit.currency} daily limit used`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-line">
        <div className={cx('h-full rounded-full', pct >= 90 ? 'bg-warning' : 'bg-forest')} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex flex-wrap justify-between gap-x-3 text-xs text-muted">
        <span><MoneyAmount value={limit.used} currency={limit.currency} /> used</span>
        <span><MoneyAmount value={limit.remaining} currency={limit.currency} /> remaining today</span>
      </div>
    </div>
  )
}
