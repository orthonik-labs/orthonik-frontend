import { createBrowserRouter, Link, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { buttonClass } from '@/components/ui/Button';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { LimitsPage } from '@/features/limits/pages/LimitsPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import { StatementsPage } from '@/features/statements/pages/StatementsPage';
import { TopUpPage } from '@/features/top-ups/pages/TopUpPage';
import { TransactionsPage } from '@/features/transactions/pages/TransactionsPage';
import { TransfersPage } from '@/features/transfers/pages/TransfersPage';
import { WalletDetailPage } from '@/features/wallets/pages/WalletDetailPage';
import { WalletsPage } from '@/features/wallets/pages/WalletsPage';
import { WithdrawalPage } from '@/features/withdrawals/pages/WithdrawalPage';

function NotFoundPage() {
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <Link to="/dashboard" className={buttonClass()}>Go to dashboard</Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/wallets', element: <WalletsPage /> },
          { path: '/wallets/:id', element: <WalletDetailPage /> },
          { path: '/transfers', element: <TransfersPage /> },
          { path: '/top-ups', element: <TopUpPage /> },
          { path: '/withdrawals', element: <WithdrawalPage /> },
          { path: '/transactions', element: <TransactionsPage /> },
          { path: '/limits', element: <LimitsPage /> },
          { path: '/statements', element: <StatementsPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
