import { Link, useParams } from 'react-router-dom';
import { MoneyAmount } from '@/components/finance/MoneyAmount';
import { TransactionList } from '@/components/finance/TransactionList';
import { PageHeader } from '@/components/layout/PageHeader';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { useTransactions } from '@/features/transactions/api';
import { formatDate, titleCase } from '@/lib/format';
import type { Wallet } from '@/types';
import { useWallet } from '../api';
import { CURRENCY_NAMES } from '../components/WalletCard';

function WalletDetail({ wallet }: { wallet: Wallet }) {
  // One wallet per currency, so filtering by currency gives this wallet's history.
  const history = useTransactions({ currency: wallet.currency, page: 0, size: 8 });
  return (
    <>
      <PageHeader eyebrow={`${wallet.currency} wallet`} title={CURRENCY_NAMES[wallet.currency]} actions={
        <>
          <Link className={buttonClass()} to={`/transfers?currency=${wallet.currency}`}>Send</Link>
          <Link className={buttonClass('secondary')} to={`/top-ups?currency=${wallet.currency}`}>Top up</Link>
          <Link className={buttonClass('secondary')} to={`/withdrawals?currency=${wallet.currency}`}>Withdraw</Link>
        </>
      } />
      <p className="eyebrow">Available balance</p>
      <MoneyAmount amount={wallet.balance} currency={wallet.currency} className="text-4xl sm:text-5xl" />
      <dl className="my-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-4 text-sm">
        {wallet.status && <div><dt className="text-muted">Status</dt><dd>{titleCase(wallet.status)}</dd></div>}
        {wallet.createdAt && <div><dt className="text-muted">Opened</dt><dd>{formatDate(wallet.createdAt, 'd MMM yyyy')}</dd></div>}
        <div><dt className="text-muted">Wallet ID</dt><dd className="money break-all">{wallet.id}</dd></div>
      </dl>
      <div className="mt-10 mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Recent activity</h2>
        <Link to={`/transactions?currency=${wallet.currency}`} className="text-sm font-semibold text-forest underline">View all</Link>
      </div>
      <QueryView query={history}>
        {(page) => page.items.length ? <TransactionList items={page.items} /> : <EmptyState title="No activity yet"><p>Top up this wallet to see it here.</p></EmptyState>}
      </QueryView>
    </>
  );
}

export function WalletDetailPage() {
  const { id = '' } = useParams();
  const wallet = useWallet(id);
  return (
    <>
      <Link to="/wallets" className="mb-4 inline-block text-sm font-semibold text-forest underline">All wallets</Link>
      <QueryView query={wallet}>{(data) => <WalletDetail wallet={data} />}</QueryView>
    </>
  );
}
