import { TYPE_LABELS } from '@/lib/format';
import { formatAmount, percentOf } from '@/lib/money';
import type { Limit } from '@/types';
import { MoneyAmount } from './MoneyAmount';

/** Shows the backend's numbers. The bar is visual only. */
export function LimitMeter({ limit, detailed }: { limit: Limit; detailed?: boolean }) {
  const label = `${TYPE_LABELS[limit.type]} ${limit.currency}`;
  return (
    <div className="space-y-2 py-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{label}</h3>
        <p className="text-sm"><MoneyAmount amount={limit.remaining} currency={limit.currency} /> <span className="text-muted">left today</span></p>
      </div>
      <progress className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-forest [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-forest" max={100} value={percentOf(limit.used, limit.dailyLimit)} aria-label={`${label}: daily limit used`} />
      {detailed && (
        <dl className="grid grid-cols-3 gap-2 text-xs">
          {([['Used today', limit.used], ['Daily limit', limit.dailyLimit], ['Per transaction', limit.perTransactionLimit]] as const).map(([name, value]) => (
            <div key={name}>
              <dt className="text-muted">{name}</dt>
              <dd className="money mt-0.5 break-all">{formatAmount(value)} {limit.currency}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
