import { format, isValid, parseISO } from 'date-fns';
import type { TransactionType } from '@/types';

export function formatDate(iso: string, pattern = 'd MMM yyyy, HH:mm'): string {
  const date = parseISO(iso);
  return isValid(date) ? format(date, pattern) : iso;
}

export const TYPE_LABELS: Record<TransactionType, string> = {
  TOP_UP: 'Top up',
  WITHDRAWAL: 'Withdrawal',
  TRANSFER: 'Transfer',
};

export function titleCase(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');
}
