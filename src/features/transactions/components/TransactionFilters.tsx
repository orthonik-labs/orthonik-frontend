import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { titleCase, TYPE_LABELS } from '@/lib/format';
import { CURRENCIES, TRANSACTION_STATUSES, TRANSACTION_TYPES } from '@/types';

interface Props {
  params: URLSearchParams;
  filtered: boolean;
  onChange: (name: string, value: string) => void;
  onClear: () => void;
}

const SELECTS = [
  { name: 'type', label: 'Type', options: TRANSACTION_TYPES.map((v) => [v, TYPE_LABELS[v]] as const) },
  { name: 'status', label: 'Status', options: TRANSACTION_STATUSES.map((v) => [v, titleCase(v)] as const) },
  { name: 'currency', label: 'Currency', options: CURRENCIES.map((v) => [v, v] as const) },
];

export function TransactionFilters({ params, filtered, onChange, onClear }: Props) {
  return (
    <form aria-label="Filter transactions" onSubmit={(e) => e.preventDefault()} className="mb-5 grid grid-cols-2 items-end gap-3 md:grid-cols-3 xl:grid-cols-6">
      {(['from', 'to'] as const).map((name) => (
        <Field key={name} label={name === 'from' ? 'From' : 'To'}>
          {(a11y) => <input {...a11y} type="date" value={params.get(name) ?? ''} onChange={(e) => onChange(name, e.target.value)} className="control" />}
        </Field>
      ))}
      {SELECTS.map(({ name, label, options }) => (
        <Field key={name} label={label}>
          {(a11y) => (
            <select {...a11y} value={params.get(name) ?? ''} onChange={(e) => onChange(name, e.target.value)} className="control">
              <option value="">All</option>
              {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          )}
        </Field>
      ))}
      <Button variant="ghost" disabled={!filtered} onClick={onClear}>Clear filters</Button>
    </form>
  );
}
