import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { LimitMeter } from '@/components/finance/LimitMeter';
import { TransactionList } from '@/components/finance/TransactionList';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { useAuth } from '@/features/auth/AuthProvider';
import { useLimits } from '@/features/limits/api';
import { useTransactions } from '@/features/transactions/api';
import { useWallets } from '@/features/wallets/api';
import { titleCase } from '@/lib/format';
import { BalanceOverview } from '../components/BalanceOverview';

export function DashboardPage() {
  const { user } = useAuth();
  const wallets = useWallets();
  const recent = useTransactions({ page: 0, size: 6 });
  const limits = useLimits();

  return (
    <>
      <PageHeader eyebrow={format(new Date(), 'EEEE, d MMMM yyyy')} title={`Hello, ${user?.fullName.split(' ')[0] ?? 'there'}`} />
      <QueryView query={wallets} rows={2}>{(list) => <BalanceOverview wallets={list} />}</QueryView>
      <div className="mt-10 grid gap-x-6 gap-y-10 xl:grid-cols-12">
        <section className="xl:col-span-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Recent transactions</h2>
            <Link to="/transactions" className="text-sm font-semibold text-forest underline">View all</Link>
          </div>
          <QueryView query={recent} rows={6}>
            {(page) => page.items.length ? <TransactionList items={page.items} /> : <EmptyState title="Nothing here yet"><p>Top up a wallet to record your first transaction.</p></EmptyState>}
          </QueryView>
        </section>
        <aside className="space-y-8 xl:col-span-4">
          <section>
            <div className="flex items-baseline justify-between border-b border-ink pb-2">
              <h2 className="text-lg font-semibold">Daily limits</h2>
              <Link to="/limits" className="text-sm font-semibold text-forest underline">All limits</Link>
            </div>
            <QueryView query={limits} rows={3}>
              {(list) => <div className="divide-y divide-line">{list.filter((l) => l.currency === 'BDT').map((l) => <LimitMeter key={l.type} limit={l} />)}</div>}
            </QueryView>
          </section>
          <section className="rounded-xl bg-sage p-5 text-sm">
            <h2 className="mb-2 font-semibold">Account</h2>
            <p className="break-words">{user?.email}</p>
            {user?.status && <p className="text-muted">Status: {titleCase(user.status)}</p>}
          </section>
        </aside>
      </div>
    </>
  );
}
