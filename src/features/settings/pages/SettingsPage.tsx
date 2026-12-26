import { useQueryClient } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { resetDemoData } from '@/demo/demo-adapter';
import { useAuth } from '@/features/auth/AuthProvider';
import { DEMO_MODE } from '@/lib/config';
import { titleCase } from '@/lib/format';
import { clearOperations } from '@/lib/idempotency';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const client = useQueryClient();
  const rows = [
    ['Name', user?.fullName],
    ['Email', user?.email],
    ['Account status', user?.status && titleCase(user.status)],
    ['User ID', user?.id],
  ].filter(([, value]) => value);

  return (
    <>
      <PageHeader eyebrow="Preferences" title="Settings" />
      <div className="max-w-2xl space-y-10">
        <section>
          <h2 className="border-b border-ink pb-2 text-lg font-semibold">Account</h2>
          <dl className="divide-y divide-line text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="text-muted">{label}</dt>
                <dd className="break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-muted">Profile editing is not supported by the backend.</p>
        </section>
        <section className="space-y-3">
          <h2 className="border-b border-ink pb-2 text-lg font-semibold">Session</h2>
          <p className="text-sm text-muted">Access tokens are short lived and kept in memory. Logging out ends this session.</p>
          <Button variant="secondary" onClick={() => void logout()}><LogOut className="size-4" aria-hidden />Log out</Button>
        </section>
        {DEMO_MODE && (
          <section className="space-y-3">
            <h2 className="border-b border-ink pb-2 text-lg font-semibold">Demo data</h2>
            <p className="text-sm text-muted">Restore the original sample wallets and transactions.</p>
            <Button variant="secondary" onClick={() => { resetDemoData(); clearOperations(); void client.resetQueries(); toast.success('Sample data restored'); }}>Reset demo data</Button>
          </section>
        )}
      </div>
    </>
  );
}
