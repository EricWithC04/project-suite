import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from '../../../core/identity/types';
import {
  AuthLayout,
  ErrorAlert,
  Field,
  PrimaryButton,
  SecondaryButton,
} from './ui';

export function ChangePasswordScreen({
  forced,
  onChanged,
  onCancel,
}: {
  forced: boolean;
  onChanged: (user: User) => void;
  onCancel?: () => void;
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (newPassword !== confirmation) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }

    setBusy(true);

    try {
      const result = await window.identity.changePassword({
        currentPassword,
        newPassword,
      });

      if (!result.ok) {
        setError(result.error.message);
        return;
      }

      onChanged(result.data);
    } catch {
      setError('No se pudo conectar con el proceso principal.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Identity"
      title={forced ? 'Cambio de contraseña obligatorio' : 'Cambiar contraseña'}
      description={
        forced
          ? 'Debes cambiar tu contraseña antes de continuar.'
          : 'Actualiza la contraseña de tu usuario local.'
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {error ? <ErrorAlert message={error} /> : null}

        <Field
          label="Contraseña actual"
          name="current-password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
        />

        <Field
          label="Nueva contraseña"
          name="new-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
        />

        <Field
          label="Confirmar nueva contraseña"
          name="new-password-confirmation"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
        />

        <div className="flex flex-col gap-2">
          <PrimaryButton disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar contraseña'}
          </PrimaryButton>

          {!forced && onCancel ? (
            <SecondaryButton onClick={onCancel}>Cancelar</SecondaryButton>
          ) : null}
        </div>
      </form>
    </AuthLayout>
  );
}
