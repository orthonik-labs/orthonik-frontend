import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { refreshAccessToken, setAccessToken, setSessionExpiredHandler } from '@/lib/api-client';
import { clearOperations } from '@/lib/idempotency';
import { queryClient } from '@/lib/query-client';
import type { User } from '@/types';
import { authApi, type Credentials } from './api';

interface Auth {
  /** undefined while the session is being restored */
  user: User | null | undefined;
  login: (credentials: Credentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<Auth | null>(null);

function clearSession(): void {
  setAccessToken(null);
  clearOperations();
  queryClient.clear();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSession();
      setUser(null);
      toast.error('Your session expired. Please sign in again.', { id: 'expired' });
    });
    // Restore the session after a reload using the HttpOnly cookie.
    refreshAccessToken()
      .then(authApi.me)
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const login = async (credentials: Credentials) => {
    setAccessToken(await authApi.login(credentials));
    queryClient.clear();
    setUser(await authApi.me());
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      toast.warning('Signed out on this screen, but the server did not confirm. Your session may still be active.');
    }
    clearSession();
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
