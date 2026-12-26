import { ArrowLeftRight, ChevronDown, FileText, Gauge, LayoutGrid, LogOut, Menu, Settings, Wallet } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../features/auth/AuthProvider'
import { isMock } from '../../services'
import { cx } from '../../lib/utils'
import { DemoNotice, Logo } from './Brand'

export const NAV_GROUPS = [
  { title: 'Overview', items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutGrid }] },
  {
    title: 'Money management',
    items: [
      { to: '/wallets', label: 'My Wallets', icon: Wallet },
      { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
      { to: '/limits', label: 'Transaction Limits', icon: Gauge },
      { to: '/statements', label: 'Statements', icon: FileText },
    ],
  },
  { title: 'Preferences', items: [{ to: '/settings', label: 'Settings', icon: Settings }] },
]

const PAGE_NAMES: Record<string, string> = {
  dashboard: 'Dashboard', wallets: 'My Wallets', transactions: 'Transactions', limits: 'Transaction Limits',
  statements: 'Statements', settings: 'Settings', transfers: 'Send Money', 'top-ups': 'Top Up', withdrawals: 'Withdraw',
}

const initials = (name: string) => name.split(/\s+/).filter((p) => !p.endsWith('.')).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')

const Avatar = ({ name }: { name: string }) => (
  <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-deep">{initials(name)}</span>
)

function Sidebar() {
  const { user, logout } = useAuth()
  return (
    <div className="on-dark flex h-full flex-col gap-6 overflow-y-auto bg-deep p-4 text-white">
      <Link to="/dashboard" className="px-2 pt-2"><Logo /></Link>
      <nav aria-label="Main" className="space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-widest text-sage uppercase">{group.title}</p>
            <ul className="space-y-1">
              {group.items.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink to={to} className={({ isActive }) => cx('flex h-11 items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors', isActive ? 'bg-mint text-deep' : 'hover:bg-dark')}>
                    <Icon className="size-[18px]" aria-hidden /> {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {/* Decoration only; hidden on short screens so navigation never gets squeezed. */}
      <svg viewBox="0 0 248 130" className="-mx-4 -mb-6 mt-auto hidden w-[248px] max-w-none shrink-0 [@media(min-height:860px)]:block" aria-hidden>
        <path className="fill-dark" d="M20 130C20 60 130 10 248 10v55c-70 0-130 25-138 65z" />
        <path className="fill-forest" d="M150 130c0-28 44-48 98-48v48z" />
      </svg>
      <div className="mt-auto space-y-2 border-t border-forest pt-4 [@media(min-height:860px)]:mt-0">
        <div className="flex items-center gap-3 px-1">
          <Avatar name={user!.fullName} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user!.fullName}</p>
            <p className="truncate text-xs text-sage">{user!.email}</p>
          </div>
        </div>
        <button type="button" onClick={() => void logout()} className="flex h-11 w-full items-center gap-3 rounded-[10px] px-3 text-sm font-medium hover:bg-dark">
          <LogOut className="size-[18px]" aria-hidden /> Logout
        </button>
      </div>
    </div>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const ref = useRef<HTMLDetailsElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    if (ref.current) ref.current.open = false
  }, [pathname])
  return (
    <details ref={ref} className="relative">
      <summary className="flex list-none items-center gap-1 rounded-full [&::-webkit-details-marker]:hidden" aria-label="Profile menu">
        <Avatar name={user!.fullName} /> <ChevronDown className="size-4" aria-hidden />
      </summary>
      <div className="absolute right-0 z-20 mt-2 w-56 rounded-card border border-line bg-white p-2 shadow-lg">
        <p className="truncate px-3 py-2 text-sm font-semibold">{user!.fullName}</p>
        <Link to="/settings" className="btn btn-ghost w-full justify-start">Settings</Link>
        <button type="button" className="btn btn-ghost w-full justify-start" onClick={() => void logout()}>Logout</button>
      </div>
    </details>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const drawer = useRef<HTMLDialogElement>(null)
  const section = pathname.split('/')[1] ?? ''
  const title = PAGE_NAMES[section] ?? 'Orthonik'

  useEffect(() => {
    drawer.current?.close()
    window.scrollTo(0, 0)
    document.title = `${title} · Orthonik`
  }, [pathname, title])

  return (
    <div className="min-h-dvh lg:pl-[248px]">
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] lg:block"><Sidebar /></aside>
      <dialog ref={drawer} className="drawer lg:hidden" aria-label="Navigation" onClick={(e) => { if (e.target === drawer.current) drawer.current.close() }}>
        <Sidebar />
      </dialog>
      {isMock && <DemoNotice />}
      <header className="flex h-[72px] items-center gap-3 border-b border-line px-4 sm:px-8">
        <button type="button" className="btn btn-outline size-11 px-0 lg:hidden" onClick={() => drawer.current?.showModal()} aria-label="Open navigation"><Menu className="size-5" /></button>
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1 text-sm">
          <ol className="flex gap-2">
            {section !== 'dashboard' && <li className="hidden text-muted sm:block"><Link to="/dashboard" className="hover:underline">Dashboard</Link> /</li>}
            {pathname.split('/')[2]
              ? <><li className="text-muted"><Link to={`/${section}`} className="hover:underline">{title}</Link> /</li><li aria-current="page" className="font-semibold">Details</li></>
              : <li aria-current="page" className="truncate font-semibold">{title}</li>}
          </ol>
        </nav>
        <UserMenu />
      </header>
      <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8"><Outlet /></main>
    </div>
  )
}

export function PageHeader({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
      {action}
    </div>
  )
}
