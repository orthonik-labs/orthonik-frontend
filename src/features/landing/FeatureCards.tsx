/** Feature card content. The hover/focus expansion lives in styles/globals.css. */
import { ArrowRight, BarChart3, ShieldCheck, Wallet, Zap } from 'lucide-react'
import { Link } from 'react-router'
import { BankArt } from '../../components/layout/Brand'
import { cx } from '../../lib/utils'

function Art({ kind }: { kind: 'bank' | 'chevrons' | 'bars' | 'arcs' }) {
  const base = 'pointer-events-none absolute right-0 bottom-0'
  if (kind === 'bank') return <BankArt className={cx(base, 'w-28 opacity-50')} />
  if (kind === 'chevrons') {
    return <svg viewBox="0 0 120 60" className={cx(base, 'right-4 bottom-4 w-20 fill-deep')} aria-hidden>{[0, 36, 72].map((x, i) => <path key={x} opacity={0.3 + i * 0.3} d={`M${x} 0h18l30 30-30 30H${x}l30-30z`} />)}</svg>
  }
  if (kind === 'bars') {
    return <svg viewBox="0 0 120 100" className={cx(base, 'right-4 w-20 fill-deep')} aria-hidden>{[30, 50, 70, 100].map((h, i) => <rect key={h} x={i * 32} y={100 - h} width="22" height={h} rx="5" opacity=".15" />)}</svg>
  }
  return <svg viewBox="0 0 120 120" className={cx(base, 'w-20')} aria-hidden><path className="fill-sage" opacity=".8" d="M0 120C0 54 54 0 120 0v40a80 80 0 0 0-80 80z" /><path className="fill-mint" d="M70 120a50 50 0 0 1 50-50v50z" /></svg>
}

export const FEATURES = [
  { title: 'Wallet Management', text: 'Manage your wallets and keep track of balances across supported currencies.', icon: Wallet, style: 'bg-mint text-charcoal', art: 'bank', to: '/wallets' },
  { title: 'Instant Transfers', text: 'Send money to other Orthonik users through a simple transfer experience.', icon: Zap, style: 'bg-lavender text-charcoal', art: 'chevrons', to: '/transfers' },
  { title: 'Transaction Insights', text: 'Track your money movement and review your transaction history.', icon: BarChart3, style: 'bg-peach text-charcoal', art: 'bars', to: '/transactions' },
  { title: 'Secure Transactions', text: 'Built with authentication, transaction validation, and financial limits.', icon: ShieldCheck, style: 'bg-dark text-white', art: 'arcs', to: '/#security' },
] as const

export function FeatureCards() {
  return (
    <ul className="feature-row grid gap-4 sm:grid-cols-2 lg:flex">
      {FEATURES.map(({ title, text, icon: Icon, style, art, to }) => (
        <li key={title} className="contents">
          <Link to={to} className={cx('feature-card relative flex min-h-80 flex-col overflow-hidden rounded-feature border border-forest p-6', style)}>
            <span className="feature-icon relative grid size-12 place-items-center rounded-card bg-deep text-mint"><Icon className="size-5" aria-hidden /></span>
            <h3 className="relative mt-5 max-w-44 text-2xl leading-tight font-extrabold">{title}</h3>
            <p className="relative mt-3 max-w-52 text-sm">{text}</p>
            <ArrowRight className="relative mt-auto size-5" aria-hidden />
            <Art kind={art} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
