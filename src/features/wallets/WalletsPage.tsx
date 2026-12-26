import { QueryView } from '../../components/feedback'
import { AddWalletCard, WalletCard } from '../../components/finance'
import { PageHeader } from '../../components/layout/AppLayout'
import { CURRENCIES } from '../../types'
import { useCreateWallet, useWallets } from './hooks'

export function WalletGrid() {
  const wallets = useWallets()
  const create = useCreateWallet()
  return (
    <QueryView query={wallets} skeleton="h-40">
      {(items) => (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((w) => <WalletCard key={w.id} wallet={w} />)}
          {CURRENCIES.filter((c) => !items.some((w) => w.currency === c)).map((currency) => (
            <AddWalletCard key={currency} currency={currency} loading={create.isPending} onCreate={() => create.mutate(currency)} />
          ))}
        </div>
      )}
    </QueryView>
  )
}

export function WalletsPage() {
  return (
    <>
      <PageHeader title="My Wallets" text="One wallet per currency. Balances are kept separately." />
      <WalletGrid />
    </>
  )
}
