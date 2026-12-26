import { createBrowserRouter, Link, Navigate, Outlet, useLocation } from 'react-router'
import { Skeleton } from '../components/feedback'
import { AppLayout } from '../components/layout/AppLayout'
import { useAuth } from '../features/auth/AuthProvider'
import { LoginPage, RegisterPage } from '../features/auth/AuthPages'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { LandingPage } from '../features/landing/LandingPage'
import { LimitsPage } from '../features/limits/LimitsPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { StatementsPage } from '../features/statements/StatementsPage'
import { TopUpPage } from '../features/top-ups/TopUpPage'
import { TransactionsPage } from '../features/transactions/TransactionsPage'
import { TransferPage } from '../features/transfers/TransferPage'
import { WalletDetailPage } from '../features/wallets/WalletDetailPage'
import { WalletsPage } from '../features/wallets/WalletsPage'
import { WithdrawalPage } from '../features/withdrawals/WithdrawalPage'

function Protected() {
  const { user, ready } = useAuth()
  const { pathname, search } = useLocation()
  if (!ready) return <div className="p-8"><Skeleton className="h-96" /></div>
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  return <Outlet />
}

const NotFound = () => (
  <div className="grid min-h-dvh place-items-center p-6 text-center">
    <div><h1 className="text-4xl font-extrabold">Page not found</h1><p className="mt-2 text-muted">That address does not exist.</p><Link to="/" className="btn btn-primary mt-6">Go home</Link></div>
  </div>
)

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <Protected />,
    children: [{
      element: <AppLayout />,
      children: [
        { path: '/dashboard', element: <DashboardPage /> },
        { path: '/wallets', element: <WalletsPage /> },
        { path: '/wallets/:id', element: <WalletDetailPage /> },
        { path: '/transfers', element: <TransferPage /> },
        { path: '/top-ups', element: <TopUpPage /> },
        { path: '/withdrawals', element: <WithdrawalPage /> },
        { path: '/transactions', element: <TransactionsPage /> },
        { path: '/limits', element: <LimitsPage /> },
        { path: '/statements', element: <StatementsPage /> },
        { path: '/settings', element: <SettingsPage /> },
      ],
    }],
  },
  { path: '*', element: <NotFound /> },
])
