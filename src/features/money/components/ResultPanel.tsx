import { CircleCheck, Clock, CircleX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MoneyAmount } from '@/components/finance/MoneyAmount';
import { TransactionStatus } from '@/components/finance/TransactionStatus';
import { Button, buttonClass } from '@/components/ui/Button';
import { DEMO_MODE } from '@/lib/config';
import { formatDate, TYPE_LABELS } from '@/lib/format';
import type { Transaction } from '@/types';

const HEADINGS = { COMPLETED: 'completed', PENDING: 'is pending', FAILED: 'failed' } as const;
const ICONS = { COMPLETED: CircleCheck, PENDING: Clock, FAILED: CircleX } as const;

export function ResultPanel({ transaction: t, onAgain }: { transaction: Transaction; onAgain: () => void }) {
  const Icon = ICONS[t.status] ?? Clock;
  return (
    <section role="status" className="panel max-w-xl space-y-4 p-6 sm:p-8">
      <Icon className="size-8 text-forest" aria-hidden />
      <h2 className="text-2xl font-semibold">
        {DEMO_MODE ? 'Simulated ' : ''}{TYPE_LABELS[t.type]} {HEADINGS[t.status] ?? 'submitted'}
      </h2>
      {DEMO_MODE && <p className="text-sm text-warning-ink">Demo only. No backend transaction was created.</p>}
      <MoneyAmount amount={t.amount} currency={t.currency} className="block text-3xl" />
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm text-muted">
        <TransactionStatus status={t.status} />
        <span>{formatDate(t.createdAt)}</span>
        <span className="money break-all">{t.id}</span>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to="/dashboard" className={buttonClass()}>Go to dashboard</Link>
        <Button variant="secondary" onClick={onAgain}>Make another</Button>
      </div>
    </section>
  );
}
