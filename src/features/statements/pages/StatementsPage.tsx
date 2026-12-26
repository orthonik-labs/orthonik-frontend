import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { format, startOfMonth } from 'date-fns';
import { Download } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { ErrorNote } from '@/components/ui/Feedback';
import { Field } from '@/components/ui/Field';
import { DEMO_MODE } from '@/lib/config';
import { CURRENCIES } from '@/types';
import { downloadStatement } from '../api';

const schema = z
  .object({
    currency: z.enum(CURRENCIES),
    from: z.string().min(1, 'Choose a start date'),
    to: z.string().min(1, 'Choose an end date'),
  })
  .refine((v) => v.from <= v.to, { path: ['to'], message: 'End date must be on or after the start date' });

export function StatementsPage() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'BDT', from: format(startOfMonth(new Date()), 'yyyy-MM-dd'), to: today },
  });
  const download = useMutation({
    mutationFn: downloadStatement,
    onSuccess: (name) => toast.success(`Downloaded ${name}`),
  });
  const run = (kind: 'CSV' | 'PDF') => handleSubmit((values) => download.mutate({ ...values, format: kind }));

  return (
    <>
      <PageHeader eyebrow="Money management" title="Statements" intro="Download one currency for a period, with a running balance." />
      <form noValidate onSubmit={run('CSV')} className="panel max-w-2xl space-y-5 p-5 sm:p-7">
        <Field label="Currency">
          {(a11y) => <select {...a11y} {...register('currency')} className="control">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Start date" error={errors.from?.message}>
            {(a11y) => <input {...a11y} {...register('from')} type="date" max={today} className="control" />}
          </Field>
          <Field label="End date" error={errors.to?.message}>
            {(a11y) => <input {...a11y} {...register('to')} type="date" max={today} className="control" />}
          </Field>
        </div>
        {download.error && <ErrorNote error={download.error} />}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={download.isPending} loading={download.isPending && download.variables?.format === 'CSV'}>
            <Download className="size-4" aria-hidden /> Download CSV
          </Button>
          <Button variant="secondary" onClick={() => void run('PDF')()} disabled={download.isPending || DEMO_MODE} loading={download.isPending && download.variables?.format === 'PDF'}>
            <Download className="size-4" aria-hidden /> Download PDF
          </Button>
        </div>
        <p className="text-sm text-muted">
          {DEMO_MODE ? 'PDF is produced by the backend, so it is unavailable in demo mode. The demo CSV is marked as sample data.' : 'PDF statements are limited to 5,000 rows and print non-Latin characters as “?”.'}
        </p>
      </form>
    </>
  );
}
