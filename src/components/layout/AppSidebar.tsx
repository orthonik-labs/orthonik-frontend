import { ArrowLeftRight, FileText, Gauge, LayoutDashboard, LogOut, Settings, Wallet } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';

export const NAVIGATION = [
  { heading: 'Overview', items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    heading: 'Money management',
    items: [
      { to: '/wallets', label: 'My Wallets', icon: Wallet },
      { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      { to: '/limits', label: 'Transaction Limits', icon: Gauge },
      { to: '/statements', label: 'Statements', icon: FileText },
    ],
  },
  { heading: 'Preferences', items: [{ to: '/settings', label: 'Settings', icon: Settings }] },
];

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 font-heading text-xl font-bold text-forest">
      <span className="grid size-7 place-items-center rounded-md bg-forest" aria-hidden>
        <span className="size-3 rounded-full border-2 border-ivory" />
      </span>
      Orthonik
    </span>
  );
}

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-surface">
      <div className="flex h-18 shrink-0 items-center border-b border-line px-6"><Brand /></div>
      <nav aria-label="Main" className="flex-1 space-y-6 py-6">
        {NAVIGATION.map((group) => (
          <div key={group.heading}>
            <p className="eyebrow px-6 pb-2">{group.heading}</p>
            {group.items.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={onNavigate} className={({ isActive }) => `flex h-11 items-center gap-3 border-l-3 px-5 text-sm font-medium transition-colors ${isActive ? 'border-forest bg-sage text-forest' : 'border-transparent hover:bg-ivory'}`}>
                <Icon className="size-4.5" aria-hidden />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-4">
        <p className="truncate px-2 text-sm font-semibold">{user?.fullName}</p>
        <p className="truncate px-2 text-xs text-muted">{user?.email}</p>
        <button type="button" onClick={() => void logout()} className="mt-2 flex h-10 w-full items-center gap-3 rounded-lg px-2 text-sm font-medium hover:bg-ivory">
          <LogOut className="size-4" aria-hidden /> Log out
        </button>
      </div>
    </div>
  );
}
