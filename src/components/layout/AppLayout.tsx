import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { DEMO_MODE } from '@/lib/config';
import { AppHeader } from './AppHeader';
import { AppSidebar } from './AppSidebar';

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (menuOpen) drawer.current?.showModal();
    else drawer.current?.close();
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-dvh lg:pl-62">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-forest focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-62 border-r border-line lg:block">
        <AppSidebar />
      </aside>
      <dialog ref={drawer} aria-label="Navigation" onClose={() => setMenuOpen(false)} onClick={(e) => e.target === e.currentTarget && setMenuOpen(false)} className="m-0 h-dvh max-h-none w-72 max-w-[85vw] p-0 text-ink">
        <AppSidebar onNavigate={() => setMenuOpen(false)} />
      </dialog>
      {DEMO_MODE && (
        <p className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-center text-xs font-medium text-warning-ink">
          Demo mode: sample data stored in this browser tab. Nothing here is a real account or transaction.
        </p>
      )}
      <AppHeader onOpenMenu={() => setMenuOpen(true)} />
      <main id="main" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
