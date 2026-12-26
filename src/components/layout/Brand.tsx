import { cx } from '../../lib/utils'

/** The supplied logo (two offset half rings) redrawn as SVG. */
export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1932 1932" className={className} aria-hidden>
      <rect width="1932" height="1932" rx="360" fill="#174B3C" />
      <path fill="#F5F4EF" d="M302 905a573.5 573.5 0 0 1 1147 0h-241.5a332 332 0 0 0-664 0z" />
      <path fill="#A7B5A9" d="M483 1026a573.5 573.5 0 0 0 1147 0h-241.5a332 332 0 0 1-664 0z" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5 font-heading text-xl font-extrabold tracking-tight', className)}>
      <LogoMark /> Orthonik
    </span>
  )
}

/** Geometric bank facade used as decoration. */
export function BankArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 240" className={className} aria-hidden>
      <path className="fill-sage" d="M20 240V130C20 70 70 20 130 20h60v220z" opacity=".7" />
      <path className="fill-peach" d="M290 240v-70a55 55 0 0 1 110 0v70z" />
      <path className="fill-dark" d="M315 240a42 42 0 0 1 85-8v8z" />
      <path className="fill-forest" d="M70 100 200 30l130 70v14H70z" />
      <path className="fill-mint" d="M110 96l90-48 90 48z" />
      <rect className="fill-dark" x="80" y="118" width="240" height="14" />
      {[92, 134, 176, 218, 260, 296].map((x) => (
        <g key={x}>
          <rect className="fill-forest" x={x} y="136" width="14" height="78" />
          <rect className="fill-dark" x={x - 3} y="136" width="20" height="6" />
        </g>
      ))}
      <path className="fill-dark" d="M72 214h256v12H72zm-14 12h284v14H58z" />
    </svg>
  )
}

export function DemoNotice({ className }: { className?: string }) {
  return (
    <p className={cx('bg-lavender px-4 py-2 text-center text-xs font-medium text-charcoal', className)}>
      <strong>Demo mode.</strong> Mock data saved in this browser. No real money moves.
    </p>
  )
}
