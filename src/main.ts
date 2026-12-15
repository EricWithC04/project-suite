import { app, BrowserWindow, dialog } from 'electron';
import started from 'electron-squirrel-startup';
import { createIdentity } from './core/identity';
import { closeDatabase, initializePersistence } from './core/persistence';
import { registerIdentityIpc } from './main/ipc/identity';
import {
  applyContentSecurityPolicy,
  createMainWindow,
  focusMainWindow,
} from './main/window';

if (started) {
  app.quit();
} else {
  startApplication();
}

function startApplication() {
  const hasSingleInstanceLock = app.requestSingleInstanceLock();

  if (!hasSingleInstanceLock) {
    app.quit();
    return;
  }

  app.on('second-instance', () => {
    focusMainWindow();
  });

  let canQuit = false;

  app.on('before-quit', (event) => {
    if (canQuit) {
      return;
    }

    event.preventDefault();

    void closeDatabase().finally(() => {
      canQuit = true;
      app.quit();
    });
  });

  app.whenReady().then(async () => {
    try {
      await initializePersistence();
      registerIdentityIpc(createIdentity());
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error desconocido.';
      dialog.showErrorBox(
        'No se pudo inicializar la base de datos',
        `La aplicación no puede continuar.\n\n${message}`,
      );
      await closeDatabase();
      app.quit();
      return;
    }

    applyContentSecurityPolicy();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
