import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MoneyAmount } from '@/components/finance/MoneyAmount';
import type { Wallet } from '@/types';

export const CURRENCY_NAMES = { BDT: 'Bangladeshi taka', USD: 'US dollar' } as const;

export function WalletCard({ wallet }: { wallet: Wallet }) {
  return (
    <Link to={`/wallets/${wallet.id}`} className="group flex flex-wrap items-center justify-between gap-4 border-b border-line py-8 transition-colors hover:bg-surface sm:px-4">
      <div>
        <p className="eyebrow">{wallet.currency} wallet</p>
        <h2 className="mt-1 text-xl font-semibold">{CURRENCY_NAMES[wallet.currency]}</h2>
      </div>
      <div className="flex items-center gap-6">
        <MoneyAmount amount={wallet.balance} currency={wallet.currency} className="text-3xl" />
        <ArrowRight className="size-5 text-forest transition-transform group-hover:translate-x-1" aria-hidden />
      </div>
    </Link>
  );
}
