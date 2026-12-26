import { TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { toApiError } from '@/lib/api-error';
import { Button } from './Button';

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 py-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-11 animate-pulse rounded-lg bg-line" />
      ))}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="space-y-2 border-y border-line py-10">
      <h3 className="font-semibold">{title}</h3>
      <div className="max-w-md space-y-4 text-sm text-muted">{children}</div>
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  const { message, code } = toApiError(error);
  return (
    <div role="alert" className="flex gap-3 rounded-[10px] border border-danger/40 bg-surface p-4 text-sm">
      <TriangleAlert className="size-5 shrink-0 text-danger" aria-hidden />
      <div>
        <p>{message}</p>
        <p className="money mt-1 text-xs text-muted">{code}</p>
      </div>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="space-y-3 py-4">
      <ErrorNote error={error} />
      <Button variant="secondary" onClick={onRetry}>Try again</Button>
    </div>
  );
}

interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
}

/** Loading, error, stale-data and background-refresh states in one place. */
export function QueryView<T>({ query, rows, children }: { query: QueryLike<T>; rows?: number; children: (data: T) => ReactNode }) {
  if (query.data === undefined) {
    return query.error ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton rows={rows} />;
  }
  return (
    <div>
      {query.error ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : null}
      <p role="status" className="sr-only">{query.isFetching ? 'Refreshing' : ''}</p>
      <div aria-busy={query.isFetching} className={query.isFetching ? 'opacity-70 transition-opacity' : 'transition-opacity'}>
        {children(query.data)}
      </div>
    </div>
  );
}
