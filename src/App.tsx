import { useCallback, useEffect, useState } from 'react';
import { AuthSection } from './components/AuthSection';
import { ClassroomModule } from './components/ClassroomModule';
import { Navbar } from './components/Navbar';
import type { ClassroomTab } from './components/Navbar';
import { PrivateDashboard } from './components/PrivateDashboard';
import type { HealthResponse, PortalSessionData } from './types/portal';

export default function App() {
  const [session, setSession] = useState<PortalSessionData | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [classroomTab, setClassroomTab] = useState<ClassroomTab>('guia');
  const [loadingSession, setLoadingSession] = useState(true);
  const [refreshingSession, setRefreshingSession] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [databaseConnected, setDatabaseConnected] = useState<boolean | null>(null);

  const loadPortalSession = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshingSession(true);
    }
    try {
      const [healthRes, meRes] = await Promise.all([
        fetch('/api/health', { credentials: 'include' }),
        fetch('/api/portal/me', { credentials: 'include' }),
      ]);

      if (healthRes.ok) {
        const health = (await healthRes.json()) as HealthResponse;
        setDatabaseConnected(health.databaseConnected);
      }

      if (meRes.ok) {
        const meData = (await meRes.json()) as PortalSessionData;
        setSession(meData);
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setLoadingSession(false);
      setRefreshingSession(false);
    }
  }, []);

  useEffect(() => {
    loadPortalSession(false);
  }, [loadPortalSession]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'X-Requested-With': 'MiPortal',
        },
        credentials: 'include',
      });
    } finally {
      setSession(null);
      setAuthMode('login');
      setLoggingOut(false);
    }
  }

  function handleNavbarPrimaryAction() {
    if (session) {
      handleLogout();
      return;
    }
    setAuthMode('login');
    const target = document.getElementById('input-correo');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      target.focus();
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        user={session?.user ?? null}
        onPrimaryAction={handleNavbarPrimaryAction}
        onNavigateClassroomTab={setClassroomTab}
        loggingOut={loggingOut}
      />

      <main className="flex-1">
        {loadingSession ? (
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 animate-pulse">
              <div className="h-6 w-48 rounded bg-slate-200" />
              <div className="mt-4 h-10 w-80 rounded bg-slate-200" />
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        ) : session ? (
          <PrivateDashboard
            session={session}
            onLogout={handleLogout}
            onRefresh={() => loadPortalSession(true)}
            refreshing={refreshingSession}
            loggingOut={loggingOut}
          />
        ) : (
          <AuthSection
            mode={authMode}
            onModeChange={setAuthMode}
            onAuthenticated={(data) => setSession(data)}
            databaseConnected={databaseConnected}
          />
        )}

        <ClassroomModule activeTab={classroomTab} onTabChange={setClassroomTab} />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Mi Portal · Aula Digital con PostgreSQL en Neon</p>
          <p>Autenticación en servidor · Contraseñas cifradas con bcrypt</p>
        </div>
      </footer>
    </div>
  );
}
