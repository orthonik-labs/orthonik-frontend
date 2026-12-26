import { useQuery } from '@tanstack/react-query'
import { Copy } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { EmptyState, QueryView } from '../../components/feedback'
import { MoneyAmount, TransactionList } from '../../components/finance'
import { PageHeader } from '../../components/layout/AppLayout'
import { Button } from '../../components/ui'
import { services } from '../../services'
import { useWallet } from './hooks'

export function WalletDetailPage() {
  const { id = '' } = useParams()
  const wallet = useWallet(id)
  // GET /transactions filters by currency; one wallet per currency makes that this wallet.
  const currency = wallet.data?.currency
  const recent = useQuery({
    queryKey: ['transactions', { currency, page: 0, size: 5 }],
    queryFn: () => services.transactions.list({ currency, page: 0, size: 5 }),
    enabled: !!currency,
  })
  const copy = () => navigator.clipboard.writeText(id).then(() => toast.success('Wallet ID copied'), () => toast.error('Could not copy. Select the ID instead.'))

  return (
    <QueryView query={wallet} skeleton="h-72">
      {(w) => (
        <>
          <PageHeader title={`${w.currency} Wallet`} text="Share the wallet ID with someone who wants to send you money." />
          <div className="card card-dark space-y-5">
            <div>
              <p className="text-sm">Available balance</p>
              <MoneyAmount value={w.balance} currency={w.currency} className="text-4xl font-semibold" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest pt-4">
              <div className="min-w-0"><p className="text-xs text-sage">Wallet ID</p><p className="money text-sm break-all">{w.id}</p></div>
              <Button variant="secondary" onClick={() => void copy()}><Copy className="size-4" aria-hidden /> Copy</Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" to={`/transfers?wallet=${w.id}`}>Send money</Link>
            <Link className="btn btn-secondary" to={`/top-ups?wallet=${w.id}`}>Top up</Link>
            <Link className="btn btn-outline" to={`/withdrawals?wallet=${w.id}`}>Withdraw</Link>
          </div>
          <section className="card">
            <h2 className="text-lg font-bold">Recent {w.currency} transactions</h2>
            <QueryView query={recent}>
              {(page) => page.items.length
                ? <TransactionList items={page.items} />
                : <EmptyState title="No transactions yet" text="Top up this wallet to make its first entry." />}
            </QueryView>
          </section>
        </>
      )}
    </QueryView>
  )
}
