import type { IdentityApi } from '../../core/identity/ipc-contract';

declare global {
  interface Window {
    identity: IdentityApi;
  }
}

export {};
