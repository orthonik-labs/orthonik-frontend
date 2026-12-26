import { ArrowRight, CirclePlus, Eye, EyeOff, Landmark, Send } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState, QueryView } from '../../components/feedback'
import { DailyLimitIndicator, MoneyAmount, TransactionList } from '../../components/finance'
import { BankArt } from '../../components/layout/Brand'
import { cx, TYPE_LABEL } from '../../lib/utils'
import type { Currency, Wallet } from '../../types'
import { useAuth } from '../auth/AuthProvider'
import { useLimits } from '../limits/hooks'
import { useTransactions } from '../transactions/hooks'
import { useWallets } from '../wallets/hooks'

const ACTIONS = [
  { to: '/transfers', label: 'Send Money', icon: Send, style: 'bg-dark text-white' },
  { to: '/top-ups', label: 'Top Up', icon: CirclePlus, style: 'bg-mint' },
  { to: '/withdrawals', label: 'Withdraw', icon: Landmark, style: 'bg-lavender' },
]

const greeting = () => {
  const hour = new Date().getHours()
  return hour >= 5 && hour < 12 ? 'Good morning' : hour >= 12 && hour < 17 ? 'Good afternoon' : 'Good evening'
}

/** One currency at a time: balances in different currencies are never added. */
function BalanceCard({ wallets, currency, onChange }: { wallets: Wallet[]; currency: Currency; onChange: (c: Currency) => void }) {
  const [hidden, setHidden] = useState(false)
  const wallet = wallets.find((w) => w.currency === currency) ?? wallets[0]
  return (
    <section className="card card-dark on-dark relative flex min-h-52 flex-col justify-between overflow-hidden">
      <div className="absolute -right-8 -bottom-16 size-52 rounded-full border-[34px] border-forest" aria-hidden />
      {!wallet ? (
        <div className="relative space-y-4"><h2 className="text-xl font-bold">No wallet yet</h2><Link to="/wallets" className="btn btn-secondary">Open your first wallet</Link></div>
      ) : (
        <>
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <h2 className="text-base font-semibold">{wallet.currency} balance</h2>
              <button type="button" className="grid size-9 place-items-center" onClick={() => setHidden(!hidden)} aria-label={hidden ? 'Show balance' : 'Hide balance'}>{hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
            </div>
            <div className="flex gap-1" role="group" aria-label="Currency">
              {wallets.map((w) => <button key={w.id} type="button" aria-pressed={w.id === wallet.id} onClick={() => onChange(w.currency)} className={cx('h-9 rounded-input px-3 text-xs font-semibold', w.id === wallet.id ? 'bg-mint text-deep' : 'bg-forest')}>{w.currency}</button>)}
            </div>
          </div>
          <p className="relative my-4">{hidden ? <span className="money text-4xl">••••••</span> : <MoneyAmount value={wallet.balance} currency={wallet.currency} className="text-4xl font-semibold sm:text-5xl" />}</p>
          <div className="relative flex justify-between text-sm"><span className="text-sage">Available balance</span><Link to={`/wallets/${wallet.id}`} className="inline-flex items-center gap-1 font-semibold">Wallet details <ArrowRight className="size-4" aria-hidden /></Link></div>
        </>
      )}
    </section>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const wallets = useWallets()
  const recent = useTransactions({ page: 0, size: 5 })
  const limits = useLimits()
  const [currency, setCurrency] = useState<Currency>('BDT')
  const selected = wallets.data?.find((w) => w.currency === currency)?.currency ?? wallets.data?.[0]?.currency ?? currency

  return (
    <>
      <section className="relative flex min-h-44 items-center overflow-hidden rounded-feature bg-mint-soft p-6 sm:p-8">
        <div className="relative z-10">
          <p className="text-lg">{greeting()},</p>
          <h1 className="text-3xl font-extrabold sm:text-5xl">{user!.fullName}</h1>
          <p className="mt-2 text-sm">Here’s a quick overview of your finances.</p>
        </div>
        <BankArt className="absolute right-0 bottom-0 hidden h-full md:block" />
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <QueryView query={wallets} skeleton="h-52">{(items) => <BalanceCard wallets={items} currency={selected} onChange={setCurrency} />}</QueryView>
        <div className="grid content-stretch gap-4">
          <nav aria-label="Quick actions" className="grid grid-cols-3 gap-3">
            {ACTIONS.map(({ to, label, icon: Icon, style }) => (
              <Link key={to} to={to} className={cx('flex min-h-24 flex-col items-center justify-center gap-3 rounded-card p-3 text-center text-sm font-semibold transition-transform hover:-translate-y-0.5', style)}>
                <Icon className="size-6" aria-hidden />{label}
              </Link>
            ))}
          </nav>
          <div className="grid gap-3 sm:grid-cols-2">
            {wallets.data?.map((w) => (
              <Link key={w.id} to={`/wallets/${w.id}`} className={cx('flex items-center justify-between gap-2 rounded-card p-4', w.currency === 'BDT' ? 'bg-cyan' : 'bg-peach')}>
                <span className="min-w-0"><span className="block text-xs">{w.currency} Wallet</span><MoneyAmount value={w.balance} currency={w.currency} className="text-lg font-semibold" /></span>
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="card">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">Recent Transactions</h2><Link to="/transactions" className="text-sm font-semibold hover:underline">View all</Link></div>
          <QueryView query={recent} skeleton="h-72">
            {(page) => page.items.length ? <TransactionList items={page.items} /> : <EmptyState title="No transactions yet" text="Your movements will appear here." />}
          </QueryView>
        </section>
        <section className="card space-y-5">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{selected} limits</h2><Link to="/limits" className="text-sm font-semibold hover:underline">View details</Link></div>
          <QueryView query={limits} skeleton="h-56">
            {(items) => (
              <>
                {items.filter((l) => l.currency === selected).map((l) => (
                  <div key={l.type} className="space-y-1">
                    <DailyLimitIndicator limit={l} />
                    <p className="flex justify-between text-xs text-muted"><span>Per {TYPE_LABEL[l.type].toLowerCase()} limit</span><MoneyAmount value={l.perTransaction} currency={l.currency} /></p>
                  </div>
                ))}
              </>
            )}
          </QueryView>
        </section>
      </div>
    </>
  )
}
