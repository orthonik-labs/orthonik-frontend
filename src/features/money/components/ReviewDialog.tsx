import { MoneyAmount } from '@/components/finance/MoneyAmount';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { ErrorNote } from '@/components/ui/Feedback';
import type { MoneyRequest } from '../useMoneyMovement';
import type { MoneyFlow } from './MoneyMovementForm';

interface Props {
  flow: MoneyFlow;
  request: MoneyRequest | null;
  busy: boolean;
  error: unknown;
  retrying: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ReviewDialog({ flow, request, busy, error, retrying, onCancel, onConfirm }: Props) {
  return (
    <Dialog open={request !== null} title={`Confirm ${flow.action.toLowerCase()}`} onClose={onCancel} busy={busy}>
      {request && (
        <div className="space-y-4">
          <div className="border-y border-line py-4">
            <MoneyAmount amount={request.amount} currency={request.currency} className="text-3xl" />
            <p className="mt-2 text-sm break-words text-muted">
              {request.recipientEmail
                ? <>To <strong className="text-ink">{request.recipientEmail}</strong>. Transfers cannot be reversed.</>
                : flow.type === 'TOP_UP' ? 'From a simulated payment source.' : 'To a simulated bank account.'}
            </p>
          </div>
          {error ? <ErrorNote error={error} /> : null}
          {retrying && !busy && <p className="text-sm text-muted">Retrying these same details reuses the same request key, so it will not be applied twice.</p>}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={onCancel} disabled={busy}>Back</Button>
            <Button onClick={onConfirm} loading={busy}>{error ? 'Retry' : 'Confirm'}</Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
