import { ipcMain } from 'electron';
import type { Identity } from '../../core/identity';
import {
  IDENTITY_CHANNELS,
  type IpcResult,
  type SetupInput,
} from '../../core/identity/ipc-contract';
import type {
  ChangePasswordInput,
  LoginInput,
  LoginResponse,
  User,
} from '../../core/identity/types';
import { IdentityError } from '../../core/identity/types';

function toErrorPayload(error: unknown) {
  if (error instanceof IdentityError) {
    return { code: error.code, message: error.message };
  }

  return {
    code: 'UNEXPECTED_ERROR',
    message: 'Ocurrió un error inesperado. Intenta nuevamente.',
  };
}

function handle<TInput, TOutput>(
  channel: string,
  handler: (input: TInput) => TOutput | Promise<TOutput>,
) {
  ipcMain.handle(
    channel,
    async (_event, input: TInput): Promise<IpcResult<TOutput>> => {
      try {
        return { ok: true, data: await handler(input) };
      } catch (error) {
        return { ok: false, error: toErrorPayload(error) };
      }
    },
  );
}

export function registerIdentityIpc(identity: Identity) {
  handle<LoginInput, LoginResponse>(IDENTITY_CHANNELS.login, (input) =>
    identity.auth.login(input),
  );

  handle<void, boolean>(IDENTITY_CHANNELS.logout, () => {
    identity.auth.logout();
    return true;
  });

  handle<void, User | null>(IDENTITY_CHANNELS.getCurrentUser, () =>
    identity.auth.getCurrentUser(),
  );

  handle<void, boolean>(
    IDENTITY_CHANNELS.needsSetup,
    async () => (await identity.users.count()) === 0,
  );

  handle<SetupInput, LoginResponse>(IDENTITY_CHANNELS.setup, async (input) => {
    const userCount = await identity.users.count();

    if (userCount > 0) {
      throw new IdentityError(
        'SETUP_NOT_ALLOWED',
        'La configuración inicial ya fue completada.',
      );
    }

    await identity.users.create({
      username: input.username,
      password: input.password,
      mustChangePassword: false,
    });

    return identity.auth.login(input);
  });

  handle<ChangePasswordInput, User>(IDENTITY_CHANNELS.changePassword, (input) =>
    identity.auth.changePassword(input.currentPassword, input.newPassword),
  );
}
