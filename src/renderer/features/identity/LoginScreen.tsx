import { useState } from 'react';
import type { FormEvent } from 'react';
import type { LoginResponse } from '../../../core/identity/types';
import { AuthLayout, ErrorAlert, Field, PrimaryButton } from './ui';

export function LoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: (response: LoginResponse) => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const result = await window.identity.login({ username, password });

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
      eyebrow="Identity"
      title="Iniciar sesión"
      description="Ingresa con tu usuario local para continuar."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error ? <ErrorAlert message={error} /> : null}

        <Field
          label="Usuario"
          name="username"
          autoComplete="username"
          autoFocus
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />

        <Field
          label="Contraseña"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <PrimaryButton disabled={busy}>
          {busy ? 'Ingresando…' : 'Ingresar'}
        </PrimaryButton>
      </form>
    </AuthLayout>
  );
}
