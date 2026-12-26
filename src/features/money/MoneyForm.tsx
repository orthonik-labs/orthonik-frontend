/** Shared form → review → confirmed result flow for top-up, withdraw and transfer. */
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router'
import { z } from 'zod'
import { AlertBanner, EmptyState, QueryView } from '../../components/feedback'
import { MoneyAmount } from '../../components/finance'
import { PageHeader } from '../../components/layout/AppLayout'
import { Button, Dialog, Select, TextInput } from '../../components/ui'
import { errorMessage, isRetryable } from '../../lib/errors'
import { AMOUNT_PATTERN, formatMoney, toUnits } from '../../lib/money'
import { formatDate } from '../../lib/utils'
import { isMock } from '../../services'
import { DEMO_RECIPIENTS } from '../../services/mock/db'
import type { Transaction, TransferInput, Wallet } from '../../types'
import { useWallets } from '../wallets/hooks'
import { useIdempotentMutation } from './useIdempotentMutation'

const base = {
  walletId: z.string().min(1, 'Choose a wallet'),
  amount: z.string().trim()
    .regex(AMOUNT_PATTERN, 'Enter a number with up to 4 decimal places')
    .refine((v) => !AMOUNT_PATTERN.test(v) || toUnits(v) > 0n, 'Amount must be more than zero'),
}
const plainSchema = z.object({ ...base, recipientWalletId: z.string() })
const transferSchema = z.object({ ...base, recipientWalletId: z.string().trim().pipe(z.uuid('Enter the full wallet ID')) })

interface Props {
  title: string
  text: string
  verb: string
  note: string
  withRecipient?: boolean
  send: (input: TransferInput, key: string) => Promise<Transaction>
}

export function MoneyPage(props: Props) {
  const wallets = useWallets()
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader title={props.title} text={props.text} />
      <QueryView query={wallets} skeleton="h-72">
        {(items) => items.length
          ? <Flow {...props} wallets={items} />
          : <div className="card"><EmptyState title="No wallet yet" text="Open a wallet before moving money." action={<Link to="/wallets" className="btn btn-primary">Go to My Wallets</Link>} /></div>}
      </QueryView>
    </div>
  )
}

function Flow({ verb, note, withRecipient, send, wallets }: Props & { wallets: Wallet[] }) {
  const [params] = useSearchParams()
  const [review, setReview] = useState<TransferInput | null>(null)
  const mutation = useIdempotentMutation(send)
  const form = useForm<TransferInput>({
    resolver: zodResolver(withRecipient ? transferSchema : plainSchema),
    defaultValues: { walletId: wallets.find((w) => w.id === params.get('wallet'))?.id ?? wallets[0]!.id, amount: '', recipientWalletId: '' },
  })
  const { errors } = form.formState
  const selected = wallets.find((w) => w.id === form.watch('walletId')) ?? wallets[0]!
  const reviewWallet = wallets.find((w) => w.id === review?.walletId)

  const close = () => { setReview(null); mutation.reset() }
  const done = mutation.data

  if (done) {
    return (
      <div className="card space-y-4 text-center" role="status">
        <CircleCheck className="mx-auto size-12 text-success" aria-hidden />
        <h2 className="text-2xl font-extrabold">{verb} completed</h2>
        <MoneyAmount value={done.amount} currency={done.currency} className="block text-3xl font-semibold" />
        <dl className="space-y-2 rounded-card bg-mint-soft p-4 text-left text-sm">
          <Row label="Status" value={done.status} />
          <Row label="Date" value={formatDate(done.createdAt)} />
          <Row label="Transaction ID" value={done.id} mono />
        </dl>
        {isMock && <p className="text-xs text-muted">Demo result. No real money moved.</p>}
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => { mutation.reset(); setReview(null); form.reset({ walletId: done.walletId, amount: '', recipientWalletId: '' }) }}>Make another</Button>
          <Link to="/transactions" className="btn btn-outline">View transactions</Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <form className="card space-y-4" noValidate onSubmit={form.handleSubmit((values) => setReview(withRecipient ? values : { ...values, recipientWalletId: '' }))}>
        <Select label="Wallet" error={errors.walletId?.message} {...form.register('walletId')}>
          {wallets.map((w) => <option key={w.id} value={w.id}>{w.currency} wallet · {formatMoney(w.balance, w.currency)}</option>)}
        </Select>
        {withRecipient && (
          <>
            <TextInput label="Recipient wallet ID" className="money" spellCheck={false} autoComplete="off" hint={`The recipient needs a ${selected.currency} wallet.`} error={errors.recipientWalletId?.message} {...form.register('recipientWalletId')} />
            {isMock && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted">Demo recipients:</span>
                {DEMO_RECIPIENTS.filter((r) => r.currency === selected.currency).map((r) => (
                  <button key={r.walletId} type="button" className="rounded-input border border-line bg-mint-soft px-2.5 py-1.5 font-medium" onClick={() => form.setValue('recipientWalletId', r.walletId, { shouldValidate: true })}>{r.name}</button>
                ))}
              </div>
            )}
          </>
        )}
        <TextInput label={`Amount (${selected.currency})`} className="money" inputMode="decimal" autoComplete="off" placeholder="0.00" error={errors.amount?.message} {...form.register('amount')} />
        <AlertBanner>{note}</AlertBanner>
        <Button type="submit" className="w-full">Review {verb.toLowerCase()}</Button>
      </form>

      <Dialog open={!!review} onClose={close} title={`Confirm ${verb.toLowerCase()}`} locked={mutation.isPending}>
        {review && reviewWallet && (
          <>
            <dl className="space-y-2 rounded-card border border-line bg-white p-4 text-sm">
              <Row label="Wallet" value={`${reviewWallet.currency} wallet`} />
              {withRecipient && <Row label="To wallet" value={review.recipientWalletId} mono />}
              <Row label="Amount" value={formatMoney(review.amount, reviewWallet.currency)} mono />
            </dl>
            <p className="text-sm">{note}</p>
            {mutation.isError && (
              <AlertBanner tone="error">
                {errorMessage(mutation.error)}
                {isRetryable(mutation.error) && <p className="mt-1">We do not know yet if it went through. Retrying is safe: it will not run twice.</p>}
              </AlertBanner>
            )}
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={close} disabled={mutation.isPending}>Back</Button>
              <Button loading={mutation.isPending} onClick={() => mutation.submit(review)}>{mutation.isError && isRetryable(mutation.error) ? 'Retry' : 'Confirm'}</Button>
            </div>
          </>
        )}
      </Dialog>
    </>
  )
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={mono ? 'money text-right font-medium break-all' : 'text-right font-medium'}>{value}</dd>
    </div>
  )
}
