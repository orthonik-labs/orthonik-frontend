import { useSearchParams } from 'react-router'
import { EmptyState, QueryView } from '../../components/feedback'
import { CurrencyBadge, MoneyAmount, TransactionList, TransactionStatus, txTitle } from '../../components/finance'
import { PageHeader } from '../../components/layout/AppLayout'
import { Button, Select, TextInput } from '../../components/ui'
import { formatDate, TYPE_LABEL } from '../../lib/utils'
import { CURRENCIES, TX_TYPES, type Currency, type Transaction, type TxType } from '../../types'
import { useTransactions } from './hooks'

function Table({ items }: { items: Transaction[] }) {
  return (
    <table className="hidden w-full text-left text-sm md:table">
      <thead className="border-b border-line text-xs text-muted">
        <tr>{['Type', 'Date', 'Status', 'Currency'].map((h) => <th key={h} scope="col" className="py-3 pr-4 font-medium">{h}</th>)}<th scope="col" className="py-3 text-right font-medium">Amount</th></tr>
      </thead>
      <tbody className="divide-y divide-line">
        {items.map((t) => (
          <tr key={t.id}>
            <td className="py-4 pr-4"><p className="font-medium">{txTitle(t)}</p><p className="money text-xs text-muted" title={t.id}>{t.id.slice(0, 8)}</p></td>
            <td className="py-4 pr-4">{formatDate(t.createdAt)}</td>
            <td className="py-4 pr-4"><TransactionStatus status={t.status} /></td>
            <td className="py-4 pr-4"><CurrencyBadge currency={t.currency} /></td>
            <td className="py-4 text-right"><MoneyAmount value={t.amount} currency={t.currency} direction={t.direction} className="font-semibold" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function TransactionsPage() {
  // Filters live in the URL so they survive reload and can be shared.
  const [params, setParams] = useSearchParams()
  const value = (key: string) => params.get(key) ?? ''
  const page = Math.max(0, Number.parseInt(value('page') || '0', 10) || 0)
  const invalidRange = !!value('from') && !!value('to') && value('from') > value('to')
  const query = useTransactions({
    page,
    size: 8,
    type: TX_TYPES.find((t) => t === value('type')),
    currency: CURRENCIES.find((c) => c === value('currency')),
    status: value('status') === 'COMPLETED' ? 'COMPLETED' : undefined,
    from: value('from') || undefined,
    to: value('to') || undefined,
  })
  const set = (key: string, next: string) => {
    const copy = new URLSearchParams(params)
    if (next) copy.set(key, next); else copy.delete(key)
    if (key !== 'page') copy.delete('page')
    setParams(copy, { replace: true })
  }

  return (
    <>
      <PageHeader title="Transactions" text="Your top-ups, withdrawals and transfers." />
      <div className="card grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Select label="Type" value={value('type')} onChange={(e) => set('type', e.target.value)}>
          <option value="">All types</option>
          {TX_TYPES.map((t: TxType) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
        </Select>
        <Select label="Currency" value={value('currency')} onChange={(e) => set('currency', e.target.value)}>
          <option value="">All currencies</option>
          {CURRENCIES.map((c: Currency) => <option key={c}>{c}</option>)}
        </Select>
        <Select label="Status" value={value('status')} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>
          <option value="COMPLETED">Completed</option>
        </Select>
        <TextInput label="From" type="date" value={value('from')} onChange={(e) => set('from', e.target.value)} />
        <TextInput label="To" type="date" value={value('to')} error={invalidRange ? 'Before the start date' : undefined} onChange={(e) => set('to', e.target.value)} />
        {params.size > 0 && <Button variant="ghost" className="justify-self-start" onClick={() => setParams({})}>Clear filters</Button>}
      </div>
      <div className="card">
        <QueryView query={query} skeleton="h-80">
          {(data) => data.items.length === 0
            ? <EmptyState title="Nothing to show" text="No transactions match these filters." action={<Button variant="outline" onClick={() => setParams({})}>Clear filters</Button>} />
            : (
              <div className={query.isPlaceholderData ? 'opacity-60' : undefined}>
                <Table items={data.items} />
                <div className="md:hidden"><TransactionList items={data.items} /></div>
                <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                  <span>Page {data.page + 1} of {data.totalPages} · {data.totalItems} transactions</span>
                  <span className="flex gap-2">
                    <Button variant="outline" disabled={data.page === 0} onClick={() => set('page', String(data.page - 1))}>Previous</Button>
                    <Button variant="outline" disabled={data.page + 1 >= data.totalPages} onClick={() => set('page', String(data.page + 1))}>Next</Button>
                  </span>
                </nav>
              </div>
            )}
        </QueryView>
      </div>
    </>
  )
}
