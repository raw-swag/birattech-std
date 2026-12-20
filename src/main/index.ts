import { join } from 'path';
import { app, BrowserWindow, dialog, protocol, session, shell } from 'electron';
import { MEDIA_SCHEME, registerMediaProtocol } from './app/protocols';
import { applySecurityHeaders, setupPermissionDenyAll } from './app/security';
import { createMainWindow } from './app/window';
import { loadAppConfig } from './core/config';
import { AppLogger } from './core/logger';
import { ensureAppDirectories, resolveAppPaths } from './core/paths';
import { openDatabase, type DatabaseHandle } from './db/client';
import { runMigrations } from './db/migrate';
import { setLastCleanExit } from './features/projects/recovery';
import { ProjectsService } from './features/projects/service';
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
let dbHandle: DatabaseHandle | null = null;
const devServerUrl = process.env['ELECTRON_RENDERER_URL'];
const config = loadAppConfig(process.env, Boolean(devServerUrl));
const appPaths = resolveAppPaths({
  appDataDir: app.getPath('appData'),
  documentsDir: app.getPath('documents'),
  tempDir: app.getPath('temp'),
  useWin32: process.platform === 'win32',
});
const logger = new AppLogger({
  logsDir: appPaths.logsDir,
  fallbackDir: appPaths.tempDir,
  level: config.logLevel,
  maxFileBytes: config.maxLogFileBytes,
});

process.on('uncaughtException', (error) => {
  logger.fatal('main', 'Uncaught exception', error);
  dialog.showErrorBox(
    'Biratech Reel Studio — Unexpected Error',
    `An unexpected error occurred: ${error.message}`,
  );
});

process.on('unhandledRejection', (reason) => {
  logger.error('main', 'Unhandled promise rejection', reason);
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  const dirCheck = ensureAppDirectories(appPaths);
  if (!dirCheck.ok) {
    logger.warn('startup', 'Some application directories could not be created', dirCheck.errors);
  }
  logger.info('startup', 'Application starting', {
    platform: process.platform,
    isDev: config.isDev,
    logsDir: logger.getLogsDir(),
  });

  try {
    const dbPath = join(appPaths.appDataDir, 'biratech-reel-studio.db');
    const migrationsFolder = app.isPackaged
      ? join(process.resourcesPath, 'drizzle')
      : join(process.cwd(), 'drizzle');
    dbHandle = openDatabase(dbPath);
    const { backupPath } = runMigrations({
      sqlite: dbHandle.sqlite,
      db: dbHandle.db,
      dbPath,
      migrationsFolder,
    });
    logger.info('db', 'Database initialized and migrated', { dbPath, backupPath });
    setLastCleanExit(dbHandle.db, false);
  } catch (error) {
    logger.fatal('db', 'Database initialization or migration failed', error);
    dialog.showErrorBox(
      'Biratech Reel Studio — Database Error',
      `Failed to open or migrate the local database. Logs: ${logger.getLogsDir()}`,
    );
    app.quit();
    return;
  }

  registerMediaProtocol();
  applySecurityHeaders(session.defaultSession, devServerUrl);
  setupPermissionDenyAll(session.defaultSession);

  const projectsService = new ProjectsService(dbHandle.db, appPaths.workspaceDir);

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
      'logs:tail': (input) => ({
        logsDir: logger.getLogsDir(),
        usingFallback: logger.isUsingFallback(),
        lines: logger.tail(input.limit),
      }),
      'logs:openFolder': async () => {
        const errMsg = await shell.openPath(logger.getLogsDir());
        return errMsg ? { opened: false, error: errMsg } : { opened: true };
      },
      'logs:write': (input) => {
        logger.log(input.level, `renderer:${input.scope}`, input.message, input.data);
        return { written: true as const };
      },
      'projects:list': (input) => ({ projects: projectsService.list(input) }),
      'projects:create': (input) => ({ project: projectsService.create(input.name) }),
      'projects:rename': (input) => ({ project: projectsService.rename(input.id, input.name) }),
      'projects:duplicate': (input) => ({ project: projectsService.duplicate(input.id) }),
      'projects:archive': (input) => ({ project: projectsService.archive(input.id) }),
      'projects:trash': (input) => {
        projectsService.trash(input.id);
        return { trashed: true as const };
      },
      'projects:restore': (input) => ({ project: projectsService.restore(input.id) }),
      'projects:open': (input) => projectsService.open(input.id),
      'projects:recoveryScan': () => projectsService.recoveryScan(),
      'projects:recover': (input) => projectsService.recover(input.projectId),
    },
    devServerUrl,
  );

  mainWindow = createMainWindow(devServerUrl);
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    logger.fatal('renderer', 'Renderer process gone', details);
  });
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
  logger.info('shutdown', 'Application shutting down');
  emitToRenderer(mainWindow, 'app:status', { status: 'shutting-down' });
  if (dbHandle) {
    setLastCleanExit(dbHandle.db, true);
    dbHandle.close();
    dbHandle = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
