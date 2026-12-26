import { formatAmount } from '@/lib/money';
import type { Currency, Direction } from '@/types';

interface Props {
  amount: string;
  currency: Currency;
  direction?: Direction;
  pending?: boolean;
  className?: string;
}

/** The only place amounts are rendered. Currency is always shown. */
export function MoneyAmount({ amount, currency, direction, pending, className = '' }: Props) {
  const color = pending ? 'text-warning-ink' : direction === 'CREDIT' ? 'text-success' : direction === 'DEBIT' ? 'text-danger' : '';
  return (
    <span className={`money font-medium break-all ${color} ${className}`}>
      {direction === 'CREDIT' ? '+' : direction === 'DEBIT' ? '−' : ''}
      {formatAmount(amount)}
      <span className="ml-1.5 text-[0.65em] font-medium text-muted">{currency}</span>
    </span>
  );
}
