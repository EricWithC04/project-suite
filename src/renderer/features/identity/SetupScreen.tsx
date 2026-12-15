import { useState } from 'react';
import type { FormEvent } from 'react';
import type { LoginResponse } from '../../../core/identity/types';
import { AuthLayout, ErrorAlert, Field, PrimaryButton } from './ui';

export function SetupScreen({
  onAuthenticated,
}: {
  onAuthenticated: (response: LoginResponse) => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setBusy(true);

    try {
      const result = await window.identity.setup({ username, password });

      if (!result.ok) {
        setError(result.error.message);
        return;
      }

      onAuthenticated(result.data);
    } catch {
      setError('No se pudo conectar con el proceso principal.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Configuración inicial"
      title="Crea el primer usuario"
      description="Todavía no existen usuarios locales. Crea uno para empezar a usar la aplicación."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error ? <ErrorAlert message={error} /> : null}

        <Field
          label="Usuario"
          name="username"
          autoComplete="username"
          autoFocus
          required
          minLength={3}
          maxLength={32}
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <Field
          label="Confirmar contraseña"
          name="password-confirmation"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />

        <p className="text-xs text-ink-muted">
          El usuario debe tener entre 3 y 32 caracteres. La contraseña debe
          tener al menos 8.
        </p>

        <PrimaryButton disabled={busy}>
          {busy ? 'Creando usuario…' : 'Crear usuario e ingresar'}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
