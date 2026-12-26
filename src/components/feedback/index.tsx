import { CircleAlert, Inbox, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { errorMessage } from '../../lib/errors'
import { cx } from '../../lib/utils'
import { Button } from '../ui'

export function AlertBanner({ tone = 'info', children }: { tone?: 'info' | 'error' | 'warning'; children: ReactNode }) {
  const Icon = tone === 'info' ? Info : CircleAlert
  const style = { info: 'border-sage bg-mint-soft', error: 'border-error bg-white', warning: 'border-warning bg-white' }[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex items-start gap-3 rounded-card border p-4 text-sm', style)}>
      <Icon className={cx('mt-0.5 size-4 shrink-0', tone === 'error' && 'text-error', tone === 'warning' && 'text-warning')} aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-card bg-mint-soft"><Inbox className="size-5" aria-hidden /></span>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{text}</p>
      {action}
    </div>
  )
}

export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 py-10 text-center">
      <CircleAlert className="size-7 text-error" aria-hidden />
      <p className="max-w-sm text-sm">{errorMessage(error)}</p>
      <Button variant="outline" onClick={retry}>Try again</Button>
    </div>
  )
}

export function Skeleton({ className = 'h-24' }: { className?: string }) {
  return <div role="status" aria-label="Loading" className={cx('animate-pulse rounded-card bg-line', className)} />
}

interface QueryLike<T> { data: T | undefined; error: unknown; isPending: boolean; isError: boolean; refetch: () => unknown }

/** One place for loading / error / data handling. Keeps old data during a failed refetch. */
export function QueryView<T>({ query, skeleton, children }: { query: QueryLike<T>; skeleton?: string; children: (data: T) => ReactNode }) {
  if (query.data !== undefined) {
    return (
      <>
        {query.isError && <AlertBanner tone="warning">Could not refresh. Showing the last loaded data.</AlertBanner>}
        {children(query.data)}
      </>
    )
  }
  if (query.isError) return <ErrorState error={query.error} retry={() => void query.refetch()} />
  return <Skeleton className={skeleton} />
}
