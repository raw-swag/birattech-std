import { app, BrowserWindow, protocol, session } from 'electron';
import { MEDIA_SCHEME, registerMediaProtocol } from './app/protocols';
import { applySecurityHeaders, setupPermissionDenyAll } from './app/security';
import { createMainWindow } from './app/window';
import { emitToRenderer, registerIpcHandlers } from './ipc/register';

protocol.registerSchemesAsPrivileged([
  {
    scheme: MEDIA_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
]);

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

let mainWindow: BrowserWindow | null = null;
const devServerUrl = process.env['ELECTRON_RENDERER_URL'];

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  registerMediaProtocol();
  applySecurityHeaders(session.defaultSession, devServerUrl);
  setupPermissionDenyAll(session.defaultSession);

  registerIpcHandlers(
    {
      'app:ping': (input) => ({
        pong: true as const,
        ...(input.message !== undefined ? { echo: input.message } : {}),
        timestamp: Date.now(),
      }),
      'app:getInfo': () => ({
        name: app.getName(),
        version: app.getVersion(),
        platform: process.platform,
        isPackaged: app.isPackaged,
      }),
    },
    devServerUrl,
  );

  mainWindow = createMainWindow(devServerUrl);
  mainWindow.webContents.once('did-finish-load', () => {
    emitToRenderer(mainWindow, 'app:status', { status: 'ready' });
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createMainWindow(devServerUrl);
    }
  });
});

app.on('before-quit', () => {
  emitToRenderer(mainWindow, 'app:status', { status: 'shutting-down' });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
