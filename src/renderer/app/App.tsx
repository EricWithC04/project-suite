import { useEffect, useState } from 'react';
import type { LoginResponse, User } from '../../core/identity/types';
import { ChangePasswordScreen } from '../features/identity/ChangePasswordScreen';
import { HomeScreen } from '../features/identity/HomeScreen';
import { LoginScreen } from '../features/identity/LoginScreen';
import { SetupScreen } from '../features/identity/SetupScreen';

type View = 'loading' | 'setup' | 'login' | 'change-password' | 'home';

export function App() {
  const [view, setView] = useState<View>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [forcedChange, setForcedChange] = useState(false);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const setup = await window.identity.needsSetup();

        if (!active) {
          return;
        }

        if (!setup.ok) {
          setView('login');
          return;
        }

        if (setup.data) {
          setView('setup');
          return;
        }

        const current = await window.identity.getCurrentUser();

        if (!active) {
          return;
        }

        if (current.ok && current.data) {
          setUser(current.data);
          setForcedChange(current.data.mustChangePassword);
          setView(current.data.mustChangePassword ? 'change-password' : 'home');
          return;
        }

        setView('login');
      } catch {
        if (active) {
          setView('login');
        }
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, []);

  function handleAuthenticated(response: LoginResponse) {
    setUser(response.user);
    setForcedChange(response.requiresPasswordChange);
    setView(response.requiresPasswordChange ? 'change-password' : 'home');
  }

  async function handleLogout() {
    try {
      await window.identity.logout();
    } catch {
      // La sesión local se limpia igualmente en el Renderer.
    }

    setUser(null);
    setForcedChange(false);
    setView('login');
  }

  if (view === 'loading') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface p-6 text-ink">
        <p className="text-sm text-ink-muted">Iniciando…</p>
      </main>
    );
  }

  if (view === 'setup') {
    return <SetupScreen onAuthenticated={handleAuthenticated} />;
  }

  if (view === 'change-password') {
    return (
      <ChangePasswordScreen
        forced={forcedChange}
        onChanged={(updated) => {
          setUser(updated);
          setForcedChange(false);
          setView('home');
        }}
        onCancel={() => setView('home')}
      />
    );
  }

  if (view === 'home' && user) {
    return (
      <HomeScreen
        user={user}
        onChangePassword={() => {
          setForcedChange(false);
          setView('change-password');
        }}
        onLogout={handleLogout}
      />
    );
  }

  return <LoginScreen onAuthenticated={handleAuthenticated} />;
}
