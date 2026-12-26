/** Shared enter → review → result flow for transfers, top-ups and withdrawals. */
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { LimitMeter } from '@/components/finance/LimitMeter';
import { MoneyAmount } from '@/components/finance/MoneyAmount';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { Field } from '@/components/ui/Field';
import { useLimits } from '@/features/limits/api';
import { OpenWalletActions } from '@/features/wallets/components/OpenWalletActions';
import { useWallets } from '@/features/wallets/api';
import { hasPending } from '@/lib/idempotency';
import { fromUnits, toUnits } from '@/lib/money';
import type { TransactionType, Wallet } from '@/types';
import { moneySchema, type MoneyFormValues } from '../schema';
import { operationId, useMoneyMovement, type Endpoint, type MoneyRequest } from '../useMoneyMovement';
import { ReviewDialog } from './ReviewDialog';
import { ResultPanel } from './ResultPanel';

export interface MoneyFlow {
  endpoint: Endpoint;
  type: TransactionType;
  title: string;
  intro: string;
  action: string;
  needsRecipient?: boolean;
}

export function MoneyMovementPage(flow: MoneyFlow) {
  const wallets = useWallets();
  return (
    <>
      <PageHeader eyebrow="Move money" title={flow.title} intro={flow.intro} />
      <QueryView query={wallets}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState title="You need a wallet first">
              <p>Open one to continue.</p>
              <OpenWalletActions wallets={list} />
            </EmptyState>
          ) : (
            <MoneyForm flow={flow} wallets={list} />
          )
        }
      </QueryView>
    </>
  );
}

function MoneyForm({ flow, wallets }: { flow: MoneyFlow; wallets: Wallet[] }) {
  const [params] = useSearchParams();
  const initial = wallets.find((w) => w.currency === params.get('currency')) ?? wallets[0]!;
  const [review, setReview] = useState<MoneyRequest | null>(null);
  const movement = useMoneyMovement(flow.endpoint);
  const limits = useLimits();
  const form = useForm<MoneyFormValues>({
    resolver: zodResolver(moneySchema(Boolean(flow.needsRecipient))),
    defaultValues: { currency: initial.currency, amount: '', recipientEmail: '' },
  });
  const { errors } = form.formState;
  const currency = useWatch({ control: form.control, name: 'currency' });
  const wallet = wallets.find((w) => w.currency === currency) ?? initial;
  const limit = limits.data?.find((l) => l.currency === wallet.currency && l.type === flow.type);

  const toReview = form.handleSubmit((values) => {
    movement.reset();
    setReview({
      currency: values.currency,
      amount: fromUnits(toUnits(values.amount)),
      ...(flow.needsRecipient ? { recipientEmail: values.recipientEmail } : {}),
    });
  });

  if (movement.data) {
    return <ResultPanel transaction={movement.data} onAgain={() => { movement.reset(); setReview(null); form.reset({ currency, amount: '', recipientEmail: '' }); }} />;
  }

  return (
    <div className="grid items-start gap-8 xl:grid-cols-12">
      <form noValidate onSubmit={toReview} className="panel space-y-5 p-5 sm:p-7 xl:col-span-7">
        <Field label={flow.type === 'TOP_UP' ? 'To wallet' : 'From wallet'} hint={<>Balance: <MoneyAmount amount={wallet.balance} currency={wallet.currency} /></>}>
          {(a11y) => (
            <select {...a11y} {...form.register('currency')} className="control">
              {wallets.map((w) => <option key={w.id} value={w.currency}>{w.currency} wallet</option>)}
            </select>
          )}
        </Field>
        {flow.needsRecipient && (
          <Field label="Recipient email" error={errors.recipientEmail?.message} hint={`They need a ${wallet.currency} wallet.`}>
            {(a11y) => <input {...a11y} {...form.register('recipientEmail')} type="email" autoComplete="off" className="control" />}
          </Field>
        )}
        <Field label={`Amount (${wallet.currency})`} error={errors.amount?.message}>
          {(a11y) => <input {...a11y} {...form.register('amount')} inputMode="decimal" autoComplete="off" placeholder="0.00" className="control money !h-16 !text-3xl" />}
        </Field>
        <Button type="submit" className="w-full">Review {flow.action.toLowerCase()}</Button>
      </form>
      <aside className="xl:col-span-5">
        <h2 className="border-b border-ink pb-2 text-lg font-semibold">Today’s limit</h2>
        <QueryView query={limits} rows={2}>
          {() => (limit ? <LimitMeter limit={limit} detailed /> : <p className="py-4 text-sm text-muted">No limit reported for this wallet.</p>)}
        </QueryView>
        <p className="border-t border-line pt-3 text-sm text-muted">The server makes the final check on balance and limits.</p>
        <Link to="/transactions" className="mt-3 inline-block text-sm font-semibold text-forest underline">View history</Link>
      </aside>
      <ReviewDialog
        flow={flow}
        request={review}
        busy={movement.isPending}
        error={movement.error}
        retrying={review ? hasPending(operationId(flow.endpoint, review)) : false}
        onCancel={() => setReview(null)}
        onConfirm={() => review && !movement.isPending && movement.mutate(review)}
      />
    </div>
  );
}
