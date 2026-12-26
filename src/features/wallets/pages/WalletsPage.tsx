import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { useWallets } from '../api';
import { OpenWalletActions } from '../components/OpenWalletActions';
import { WalletCard } from '../components/WalletCard';

export function WalletsPage() {
  const wallets = useWallets();
  return (
    <>
      <PageHeader eyebrow="Money management" title="My Wallets" intro="One wallet per currency. Balances come from the server." />
      <QueryView query={wallets}>
        {(list) => (
          <div className="space-y-6">
            {list.length === 0 ? (
              <EmptyState title="No wallets yet"><p>Open a BDT or USD wallet to start moving money.</p></EmptyState>
            ) : (
              <div className="border-t border-line">{list.map((w) => <WalletCard key={w.id} wallet={w} />)}</div>
            )}
            <OpenWalletActions wallets={list} />
          </div>
        )}
      </QueryView>
    </>
  );
}
