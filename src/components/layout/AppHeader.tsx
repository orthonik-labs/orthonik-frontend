import { ChevronDown, Menu, Send } from 'lucide-react';
import { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { buttonClass } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthProvider';

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  wallets: 'My Wallets',
  transfers: 'Send Money',
  'top-ups': 'Top Up',
  withdrawals: 'Withdraw',
  transactions: 'Transactions',
  limits: 'Transaction Limits',
  statements: 'Statements',
  settings: 'Settings',
};

export function AppHeader({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [, section = '', child] = pathname.split('/');
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute('open');

  return (
    <header className="sticky top-0 z-10 flex h-18 items-center gap-3 border-b border-line bg-ivory px-4 lg:px-8">
      <button type="button" onClick={onOpenMenu} aria-label="Open navigation" className="rounded-lg p-2 hover:bg-sage lg:hidden">
        <Menu className="size-5" aria-hidden />
      </button>
      <p className="min-w-0 flex-1 truncate text-sm font-medium">
        {TITLES[section] ?? 'Orthonik'}
        {child && <span className="text-muted"> / Details</span>}
      </p>
      <Link to="/transfers" className={buttonClass('secondary')}>
        <Send className="size-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">Send money</span>
      </Link>
      <details ref={menu} className="relative" onKeyDown={(e) => e.key === 'Escape' && close()} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}>
        <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-1 hover:bg-sage" aria-label="Profile menu">
          <span className="grid size-9 place-items-center rounded-full bg-forest text-sm font-semibold text-white">{user?.fullName.charAt(0).toUpperCase()}</span>
          <ChevronDown className="size-4" aria-hidden />
        </summary>
        <div className="panel absolute right-0 mt-2 w-60 p-2 text-sm">
          <p className="truncate px-3 py-2 text-muted">{user?.email}</p>
          <Link to="/settings" onClick={close} className="block rounded-lg px-3 py-2 hover:bg-sage">Settings</Link>
          <button type="button" onClick={() => void logout()} className="block w-full rounded-lg px-3 py-2 text-left hover:bg-sage">Log out</button>
        </div>
      </details>
    </header>
  );
}
