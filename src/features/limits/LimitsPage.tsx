import { EmptyState, QueryView } from '../../components/feedback'
import { DailyLimitIndicator, MoneyAmount } from '../../components/finance'
import { PageHeader } from '../../components/layout/AppLayout'
import { CURRENCIES } from '../../types'
import { useLimits } from './hooks'

export function LimitsPage() {
  const limits = useLimits()
  return (
    <>
      <PageHeader title="Transaction Limits" text="Daily limits reset at midnight, Dhaka time." />
      <QueryView query={limits} skeleton="h-96">
        {(items) => items.length === 0
          ? <div className="card"><EmptyState title="No limits" text="No limit information is available." /></div>
          : (
            <div className="grid gap-4 lg:grid-cols-2">
              {CURRENCIES.map((currency) => (
                <section key={currency} className="card space-y-6">
                  <h2 className="text-xl font-bold">{currency} limits</h2>
                  {items.filter((l) => l.currency === currency).map((limit) => (
                    <div key={limit.type} className="space-y-2 border-t border-line pt-4">
                      <DailyLimitIndicator limit={limit} />
                      <p className="flex justify-between gap-3 rounded-input bg-mint-soft px-3 py-2 text-xs"><span>Per-transaction limit</span><MoneyAmount value={limit.perTransaction} currency={currency} className="font-semibold" /></p>
                    </div>
                  ))}
                </section>
              ))}
            </div>
          )}
      </QueryView>
    </>
  )
}
