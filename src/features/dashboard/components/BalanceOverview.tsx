import { ArrowDownToLine, ArrowUpFromLine, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MoneyAmount } from '@/components/finance/MoneyAmount';
import { buttonClass } from '@/components/ui/Button';
import { OpenWalletActions } from '@/features/wallets/components/OpenWalletActions';
import { CURRENCIES, type Wallet } from '@/types';

export function BalanceOverview({ wallets }: { wallets: Wallet[] }) {
  return (
    <section aria-label="Balances" className="space-y-6">
      <div className="grid gap-6 md:grid-cols-12">
        {CURRENCIES.map((currency) => {
          const wallet = wallets.find((w) => w.currency === currency);
          const primary = currency === 'BDT';
          return (
            <div key={currency} className={primary ? 'md:col-span-7' : 'md:col-span-5 md:border-l md:border-line md:pl-6'}>
              <p className="eyebrow">{currency} balance</p>
              {wallet ? (
                <Link to={`/wallets/${wallet.id}`} className="mt-2 inline-block rounded-md hover:underline">
                  <MoneyAmount amount={wallet.balance} currency={currency} className={primary ? 'text-4xl sm:text-5xl' : 'text-3xl'} />
                </Link>
              ) : (
                <p className="mt-2 text-sm text-muted">No {currency} wallet yet.</p>
              )}
            </div>
          );
        })}
      </div>
      <OpenWalletActions wallets={wallets} />
      <nav aria-label="Quick actions" className="flex flex-wrap gap-3 border-y border-line py-4">
        <Link to="/transfers" className={buttonClass()}><Send className="size-4" aria-hidden />Send Money</Link>
        <Link to="/top-ups" className={buttonClass('secondary')}><ArrowDownToLine className="size-4" aria-hidden />Top Up</Link>
        <Link to="/withdrawals" className={buttonClass('secondary')}><ArrowUpFromLine className="size-4" aria-hidden />Withdraw</Link>
      </nav>
    </section>
  );
}
