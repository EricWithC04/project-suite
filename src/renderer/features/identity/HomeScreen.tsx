import type { User } from '../../../core/identity/types';
import { SecondaryButton } from './ui';

export function HomeScreen({
  user,
  onChangePassword,
  onLogout,
}: {
  user: User;
  onChangePassword: () => void;
  onLogout: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6 text-ink">
      <section className="w-full max-w-lg rounded-2xl border border-border-subtle bg-surface-raised p-8 shadow-sm">
        <p className="text-sm font-medium text-accent">Identity</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Hola, {user.username}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Sesión local iniciada correctamente.
        </p>

        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border-subtle bg-surface p-4 text-sm">
          <div>
            <dt className="text-ink-muted">Usuario</dt>
            <dd className="mt-1 font-medium">{user.username}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">ID</dt>
            <dd className="mt-1 font-medium">{user.id}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">Estado</dt>
            <dd className="mt-1 font-medium">
              {user.isActive ? 'Activo' : 'Inactivo'}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">Contraseña</dt>
            <dd className="mt-1 font-medium">
              {user.mustChangePassword ? 'Cambio pendiente' : 'Actualizada'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <SecondaryButton onClick={onChangePassword}>
            Cambiar contraseña
          </SecondaryButton>
          <SecondaryButton onClick={onLogout}>Cerrar sesión</SecondaryButton>
        </div>
      </section>
    </main>
  );
}
