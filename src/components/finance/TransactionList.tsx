import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { formatDate, TYPE_LABELS } from '@/lib/format';
import type { Transaction } from '@/types';
import { MoneyAmount } from './MoneyAmount';
import { TransactionStatus } from './TransactionStatus';

export function describe(t: Transaction): string {
  if (t.type === 'TOP_UP') return 'Wallet top up';
  if (t.type === 'WITHDRAWAL') return 'Withdrawal to bank';
  const who = t.counterparty ?? 'another user';
  return t.direction === 'CREDIT' ? `Received from ${who}` : `Sent to ${who}`;
}

/** Ledger-style rows that reflow on narrow screens. Select a row for details. */
export function TransactionList({ items }: { items: Transaction[] }) {
  const [selected, setSelected] = useState<Transaction | null>(null);
  return (
    <>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((t) => {
          const Icon = t.direction === 'CREDIT' ? ArrowDownLeft : ArrowUpRight;
          return (
            <li key={t.id}>
              <button type="button" onClick={() => setSelected(t)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-1 py-3.5 text-left transition-colors hover:bg-sage/40 sm:grid-cols-[auto_minmax(0,1fr)_6.5rem_minmax(9rem,auto)]">
                <Icon className="size-4 text-muted" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{describe(t)}</span>
                  <span className="block text-xs text-muted">{TYPE_LABELS[t.type]} · {formatDate(t.createdAt, 'd MMM, HH:mm')}</span>
                </span>
                <span className="col-start-2 sm:col-start-auto"><TransactionStatus status={t.status} /></span>
                <span className="col-start-3 row-start-1 text-right sm:col-start-auto sm:row-start-auto">
                  <MoneyAmount amount={t.amount} currency={t.currency} direction={t.direction} pending={t.status === 'PENDING'} className="text-sm" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Dialog open={selected !== null} title="Transaction details" onClose={() => setSelected(null)}>
        {selected && (
          <dl className="divide-y divide-line text-sm">
            {[
              ['Description', describe(selected)],
              ['Amount', <MoneyAmount key="a" amount={selected.amount} currency={selected.currency} direction={selected.direction} />],
              ['Type', TYPE_LABELS[selected.type]],
              ['Status', <TransactionStatus key="s" status={selected.status} />],
              ['Date', formatDate(selected.createdAt)],
              ['Transaction ID', <span key="i" className="money break-all font-normal">{selected.id}</span>],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0 text-right break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Dialog>
    </>
  );
}
