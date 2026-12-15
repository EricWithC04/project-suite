import { contextBridge, ipcRenderer } from 'electron';
import {
  IDENTITY_CHANNELS,
  type IdentityApi,
} from './core/identity/ipc-contract';

const identity: IdentityApi = {
  login: (input) => ipcRenderer.invoke(IDENTITY_CHANNELS.login, input),
  logout: () => ipcRenderer.invoke(IDENTITY_CHANNELS.logout),
  getCurrentUser: () => ipcRenderer.invoke(IDENTITY_CHANNELS.getCurrentUser),
  needsSetup: () => ipcRenderer.invoke(IDENTITY_CHANNELS.needsSetup),
  setup: (input) => ipcRenderer.invoke(IDENTITY_CHANNELS.setup, input),
  changePassword: (input) =>
    ipcRenderer.invoke(IDENTITY_CHANNELS.changePassword, input),
};

contextBridge.exposeInMainWorld('identity', identity);
