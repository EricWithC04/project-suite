import { app, BrowserWindow, dialog } from 'electron';
import started from 'electron-squirrel-startup';
import { closeDatabase, openDatabase } from './main/db/connection';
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

  app.on('before-quit', () => {
    closeDatabase();
  });

  app.whenReady().then(() => {
    try {
      openDatabase();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error desconocido.';
      dialog.showErrorBox(
        'No se pudo abrir la base de datos',
        `La aplicación no puede continuar.\n\n${message}`,
      );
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
