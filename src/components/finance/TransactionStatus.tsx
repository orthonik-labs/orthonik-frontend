import { titleCase } from '@/lib/format';
import type { TransactionStatus as Status } from '@/types';

const STYLES: Record<Status, string> = {
  COMPLETED: 'text-success border-success/40',
  PENDING: 'text-warning-ink border-warning/60',
  FAILED: 'text-danger border-danger/40',
};

export function TransactionStatus({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${STYLES[status] ?? 'text-info border-info/40'}`}>
      {titleCase(status)}
    </span>
  );
}
