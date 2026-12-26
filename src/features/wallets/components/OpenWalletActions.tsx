import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CURRENCIES, type Wallet } from '@/types';
import { useOpenWallet } from '../api';

/** Offers only the currencies the user does not have yet. */
export function OpenWalletActions({ wallets }: { wallets: Wallet[] }) {
  const open = useOpenWallet();
  return (
    <div className="flex flex-wrap gap-2">
      {CURRENCIES.filter((c) => !wallets.some((w) => w.currency === c)).map((currency) => (
        <Button key={currency} variant="secondary" disabled={open.isPending} loading={open.isPending && open.variables === currency} onClick={() => open.mutate(currency)}>
          <Plus className="size-4" aria-hidden /> Open {currency} wallet
        </Button>
      ))}
    </div>
  );
}
