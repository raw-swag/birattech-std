import { join } from 'path';
import { BrowserWindow } from 'electron';
import { hardenWebContents } from './security';

export function createMainWindow(devServerUrl?: string): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  hardenWebContents(mainWindow.webContents, devServerUrl);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  return mainWindow;
}
