import type {
  ChangePasswordInput,
  LoginInput,
  LoginResponse,
  User,
} from './types';

export const IDENTITY_CHANNELS = {
  login: 'identity:login',
  logout: 'identity:logout',
  getCurrentUser: 'identity:get-current-user',
  needsSetup: 'identity:needs-setup',
  setup: 'identity:setup',
  changePassword: 'identity:change-password',
} as const;

export interface IpcErrorPayload {
  code: string;
  message: string;
}

export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: IpcErrorPayload };

export interface SetupInput {
  username: string;
  password: string;
}

/**
 * API expuesta por Preload al Renderer.
 */
export interface IdentityApi {
  login(input: LoginInput): Promise<IpcResult<LoginResponse>>;
  logout(): Promise<IpcResult<boolean>>;
  getCurrentUser(): Promise<IpcResult<User | null>>;
  needsSetup(): Promise<IpcResult<boolean>>;
  setup(input: SetupInput): Promise<IpcResult<LoginResponse>>;
  changePassword(input: ChangePasswordInput): Promise<IpcResult<User>>;
}
