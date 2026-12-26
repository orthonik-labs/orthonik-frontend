import { useSearchParams } from 'react-router-dom';
import { TransactionList } from '@/components/finance/TransactionList';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { CURRENCIES, TRANSACTION_STATUSES, TRANSACTION_TYPES } from '@/types';
import { useTransactions } from '../api';
import { TransactionFilters } from '../components/TransactionFilters';

const oneOf = <T extends string>(options: readonly T[], value: string | null) =>
  options.find((o) => o === value);

/** Filters live in the URL, so they survive reloads and can be linked to. */
export function TransactionsPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, Number.parseInt(params.get('page') ?? '0', 10) || 0);
  const from = params.get('from') || undefined;
  const to = params.get('to') || undefined;
  const badRange = Boolean(from && to && from > to);
  const query = useTransactions({
    page,
    size: 10,
    from: badRange ? undefined : from,
    to: badRange ? undefined : to,
    type: oneOf(TRANSACTION_TYPES, params.get('type')),
    status: oneOf(TRANSACTION_STATUSES, params.get('status')),
    currency: oneOf(CURRENCIES, params.get('currency')),
  });
  const filtered = ['from', 'to', 'type', 'status', 'currency'].some((k) => params.has(k));

  const update = (name: string, value: string) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(name, value);
      else next.delete(name);
      if (name !== 'page') next.delete('page');
      return next;
    }, { replace: true });

  return (
    <>
      <PageHeader eyebrow="Money management" title="Transactions" intro="Your history, newest first." />
      <TransactionFilters params={params} onChange={update} onClear={() => setParams({}, { replace: true })} filtered={filtered} />
      {badRange && <p role="alert" className="mb-3 text-sm text-danger">The start date is after the end date, so dates are being ignored.</p>}
      <QueryView query={query} rows={6}>
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState title={filtered ? 'No transactions match' : 'No transactions yet'}>
              <p>{filtered ? 'Change or clear the filters.' : 'Top up a wallet to make your first one.'}</p>
            </EmptyState>
          ) : (
            <>
              <TransactionList items={data.items} />
              <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <p className="text-muted">Page {data.page + 1} of {data.totalPages} · {data.totalItems} total</p>
                <div className="flex gap-2">
                  <Button variant="secondary" disabled={page === 0} onClick={() => update('page', String(page - 1))}>Previous</Button>
                  <Button variant="secondary" disabled={page + 1 >= data.totalPages} onClick={() => update('page', String(page + 1))}>Next</Button>
                </div>
              </nav>
            </>
          )
        }
      </QueryView>
    </>
  );
}
