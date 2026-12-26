import { LimitMeter } from '@/components/finance/LimitMeter';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState, QueryView } from '@/components/ui/Feedback';
import { DEMO_MODE } from '@/lib/config';
import { CURRENCIES } from '@/types';
import { useLimits } from '../api';

export function LimitsPage() {
  const limits = useLimits();
  return (
    <>
      <PageHeader eyebrow="Money management" title="Transaction Limits" intro={DEMO_MODE ? 'Sample limits for demo mode. The real values come from the backend.' : 'Today’s limits, as reported by the server.'} />
      <QueryView query={limits} rows={6}>
        {(list) =>
          list.length === 0 ? (
            <EmptyState title="No limits to show"><p>The server returned no limits for your account.</p></EmptyState>
          ) : (
            <div className="grid gap-x-12 gap-y-8 xl:grid-cols-2">
              {CURRENCIES.map((currency) => (
                <section key={currency}>
                  <h2 className="border-b border-ink pb-2 text-lg font-semibold">{currency}</h2>
                  <div className="divide-y divide-line">
                    {list.filter((l) => l.currency === currency).map((l) => <LimitMeter key={l.type} limit={l} detailed />)}
                  </div>
                </section>
              ))}
            </div>
          )
        }
      </QueryView>
    </>
  );
}
