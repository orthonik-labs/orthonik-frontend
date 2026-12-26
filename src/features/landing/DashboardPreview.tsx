/** Static illustration with invented numbers, always labelled as sample data. */
import { ArrowLeftRight, FileText, Gauge, LayoutGrid, Wallet } from 'lucide-react'
import { LogoMark } from '../../components/layout/Brand'
import { cx } from '../../lib/utils'

const NAV = [[LayoutGrid, 'Dashboard'], [Wallet, 'My Wallets'], [ArrowLeftRight, 'Transactions'], [Gauge, 'Limits'], [FileText, 'Statements']] as const

export function DashboardPreview({ className }: { className?: string }) {
  return (
    <figure className={cx('overflow-hidden rounded-feature bg-ivory text-charcoal shadow-2xl', className)} aria-label="Preview of the Orthonik dashboard with sample data">
      <div className="flex">
        <div className="hidden w-32 shrink-0 space-y-1 border-r border-line p-3 sm:block">
          <p className="mb-3 flex items-center gap-1.5 font-heading text-sm font-extrabold"><LogoMark className="size-5" />Orthonik</p>
          {NAV.map(([Icon, label], i) => (
            <p key={label} className={cx('flex items-center gap-1.5 rounded-input px-2 py-1.5 text-[11px] font-medium', i === 0 && 'bg-mint')}><Icon className="size-3" />{label}</p>
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-heading text-sm font-bold">Overview</p>
            <span className="rounded-input bg-lavender px-2 py-0.5 text-[10px] font-semibold">Sample data</span>
          </div>
          <div className="rounded-card bg-dark p-4 text-white">
            <p className="text-[11px]">BDT wallet · available</p>
            <p className="money text-2xl font-semibold">৳85,450.00</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-card bg-peach p-3"><p className="text-[11px]">USD wallet</p><p className="money text-sm font-semibold">$240.50</p></div>
            <div className="rounded-card bg-mint-soft p-3"><p className="text-[11px]">Daily transfer left</p><p className="money text-sm font-semibold">৳49,000.00</p></div>
          </div>
          <div className="rounded-card border border-line bg-white px-3 py-1 text-[11px]">
            <p className="flex justify-between border-b border-line py-2"><span>Money received</span><span className="money text-success">+৳2,500.00</span></p>
            <p className="flex justify-between py-2"><span>Money sent</span><span className="money text-error">−৳1,000.00</span></p>
          </div>
        </div>
      </div>
    </figure>
  )
}
