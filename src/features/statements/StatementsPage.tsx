import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { subDays } from 'date-fns'
import { FileSpreadsheet, FileText } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { AlertBanner } from '../../components/feedback'
import { PageHeader } from '../../components/layout/AppLayout'
import { Button, Select, TextInput } from '../../components/ui'
import { errorMessage } from '../../lib/errors'
import { saveFile, toDateInput } from '../../lib/utils'
import { isMock, services } from '../../services'
import { CURRENCIES, type StatementInput } from '../../types'

const schema = z.object({
  currency: z.enum(CURRENCIES),
  from: z.string().min(1, 'Choose a start date'),
  to: z.string().min(1, 'Choose an end date'),
}).refine((v) => v.from <= v.to, { path: ['to'], message: 'End date is before the start date' })

export function StatementsPage() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'BDT', from: toDateInput(subDays(new Date(), 30)), to: toDateInput(new Date()) },
  })
  const { errors } = form.formState
  const download = useMutation({
    mutationFn: (input: StatementInput) => services.statements.download(input),
    onSuccess: ({ blob, filename }) => { saveFile(blob, filename); toast.success('Download started') },
  })
  const start = (format: 'csv' | 'pdf') => void form.handleSubmit((values) => download.mutate({ ...values, format }))()
  const loading = (format: string) => download.isPending && download.variables?.format === format

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageHeader title="Statements" text="One currency and period, with a running balance." />
      <form className="card space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); start('pdf') }}>
        <Select label="Currency" {...form.register('currency')}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</Select>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="From" type="date" error={errors.from?.message} {...form.register('from')} />
          <TextInput label="To" type="date" error={errors.to?.message} {...form.register('to')} />
        </div>
        {isMock && <AlertBanner>Demo files are built from mock data and marked “not a real statement”.</AlertBanner>}
        {download.isError && <AlertBanner tone="error">{errorMessage(download.error)}</AlertBanner>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={loading('pdf')} disabled={download.isPending}><FileText className="size-4" aria-hidden /> Download PDF</Button>
          <Button variant="secondary" loading={loading('csv')} disabled={download.isPending} onClick={() => start('csv')}><FileSpreadsheet className="size-4" aria-hidden /> Download CSV</Button>
        </div>
      </form>
    </div>
  )
}
