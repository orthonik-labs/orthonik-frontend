import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '@/components/ui/Feedback';
import { useAuth } from './AuthProvider';

function Restoring() {
  return <div className="mx-auto max-w-md p-8"><Skeleton /></div>;
}

export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) return <Restoring />;
  if (user === null) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function GuestOnly() {
  const { user } = useAuth();
  const state = useLocation().state as { from?: string } | null;
  if (user === undefined) return <Restoring />;
  // Also performs the post-login redirect back to the page that was asked for.
  if (user) return <Navigate to={state?.from ?? '/dashboard'} replace />;
  return <Outlet />;
}
