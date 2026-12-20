import { join } from 'path';
import { app, BrowserWindow, dialog, protocol, session, shell } from 'electron';
import { z } from 'zod';
import { OllamaAdapter } from './ai/adapters/ollama';
import { OpenAiCompatibleAdapter } from './ai/adapters/openaiCompatible';
import { AiProviderRegistry } from './ai/registry';
import type { LlmProvider } from './ai/types';
import { MEDIA_SCHEME, registerMediaProtocol } from './app/protocols';
import { applySecurityHeaders, setupPermissionDenyAll } from './app/security';
import { createMainWindow } from './app/window';
import { loadAppConfig } from './core/config';
import { JobRunner } from './core/jobs/runner';
import { AppLogger } from './core/logger';
import { ensureAppDirectories, resolveAppPaths } from './core/paths';
import { openDatabase, type DatabaseHandle } from './db/client';
import { runMigrations } from './db/migrate';
import { ActivityLogRepository } from './db/repositories/settings';
import { purgeAsset } from './features/assets/delete';
import { findDuplicateGroups, mergeDuplicateGroup } from './features/assets/duplicates';
import {
  createFolder,
  deleteFolder,
  listFolders,
  moveAssetsToFolder,
  renameFolder,
} from './features/assets/folders';
import { importAssets } from './features/assets/import';
import { relinkAsset } from './features/assets/relink';
import { searchAssets } from './features/assets/search';
import {
  addTagToAsset,
  listAssetTags,
  listTags,
  removeTagFromAsset,
} from './features/assets/tags';
import { getAssetById, listAssets, restoreAsset, softDeleteAsset } from './features/assets/trash';
import { getAssetUsagesList } from './features/assets/usage';
import { BrandService } from './features/brand/service';
import { setLastCleanExit } from './features/projects/recovery';
import { ProjectsService } from './features/projects/service';
import { PromptService } from './features/prompts/service';
import { ScriptsRepository } from './features/scripts/repository';
import { SettingsService } from './features/settings/service';
import { IdeasRepository } from './features/strategy/ideas';
import { StrategistService } from './features/strategy/service';
import { detectTool } from './features/tools/detect';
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

  registerMediaProtocol(dbHandle.db);
  applySecurityHeaders(session.defaultSession, devServerUrl);
  setupPermissionDenyAll(session.defaultSession);

  const projectsService = new ProjectsService(dbHandle.db, appPaths.workspaceDir);
  const settingsService = new SettingsService(dbHandle.db, appPaths.workspaceDir);
  const activityRepo = new ActivityLogRepository(dbHandle.db);
  const brandService = new BrandService(dbHandle.db, appPaths.workspaceDir);
  const aiRegistry = new AiProviderRegistry(dbHandle.db);
  const ideasRepo = new IdeasRepository(dbHandle.db);
  const strategistService = new StrategistService(dbHandle.db);
  const scriptsRepo = new ScriptsRepository(dbHandle.db);
  const promptService = new PromptService(dbHandle.db);
  const jobRunner = new JobRunner(dbHandle.db, 2, (ev) => {
    emitToRenderer(mainWindow, 'jobs:progress', ev);
  });
  jobRunner.queue.markInterruptedOnStartup();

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
      'settings:getAll': () => settingsService.getAll(),
      'settings:set': (input) => {
        const saved = settingsService.set(input.key, input.value);
        emitToRenderer(mainWindow, 'settings:changed', { key: input.key, value: saved });
        return { saved: true as const };
      },
      'tools:detect': (input) => detectTool(input.tool, input.customPath),
      'dashboard:summary': () => {
        const all = projectsService.list({ includeArchived: true, includeTrashed: false });
        const draftCount = all.filter((p) => p.status === 'draft').length;
        return {
          projectCount: all.length,
          draftCount,
          recentActivity: activityRepo.recent(10).map((a) => ({
            id: a.id,
            at: a.at,
            type: a.type,
            summary: a.summary,
          })),
        };
      },
      'brand:get': () => brandService.getFull(),
      'brand:updateProfile': (input) => brandService.repo.updateProfile(input),
      'brand:upsertService': (input) => brandService.repo.upsertService(input),
      'brand:deleteService': (input) => {
        brandService.repo.deleteService(input.id);
        return { deleted: true as const };
      },
      'brand:upsertPersona': (input) => brandService.repo.upsertPersona(input),
      'brand:deletePersona': (input) => {
        brandService.repo.deletePersona(input.id);
        return { deleted: true as const };
      },
      'brand:upsertPillar': (input) => brandService.repo.upsertPillar(input),
      'brand:deletePillar': (input) => {
        brandService.repo.deletePillar(input.id);
        return { deleted: true as const };
      },
      'brand:upsertFact': (input) => brandService.repo.upsertFact(input),
      'brand:approveFact': (input) => brandService.repo.approveFact(input.id, input.approved),
      'brand:deleteFact': (input) => {
        brandService.repo.deleteFact(input.id);
        return { deleted: true as const };
      },
      'brand:buildContext': (input) => brandService.buildContext(input.maxChars),
      'brand:getTokens': () => brandService.getTokens(),
      'brand:upsertColor': (input) => brandService.repo.upsertColor(input),
      'brand:deleteColor': (input) => {
        brandService.repo.deleteColor(input.id);
        return { deleted: true as const };
      },
      'brand:upsertFont': (input) => brandService.repo.upsertFont(input),
      'brand:deleteFont': (input) => {
        brandService.repo.deleteFont(input.id);
        return { deleted: true as const };
      },
      'brand:importLogo': (input) => brandService.importLogo(input.fileName, input.base64Data),
      'brand:importFont': (input) =>
        brandService.importFont(
          input.role,
          input.family,
          input.fileName,
          input.base64Data,
          input.licenseNote,
        ),
      'assets:pickDialog': async () => {
        const res = await dialog.showOpenDialog({
          properties: ['openFile', 'multiSelections'],
          filters: [
            {
              name: 'Media Files',
              extensions: ['mp4', 'mov', 'webm', 'mkv', 'mp3', 'wav', 'aac', 'm4a', 'png', 'jpg', 'jpeg', 'webp'],
            },
          ],
        });
        return { paths: res.canceled ? [] : res.filePaths };
      },
      'assets:import': async (input) => ({
        imported: await importAssets(dbHandle!.db, appPaths.workspaceDir, input.paths, {
          storageMode: input.storageMode,
          ffprobePath: settingsService.getAll()['tools.ffprobePath'],
        }),
      }),
      'assets:get': (input) => {
        const asset = getAssetById(dbHandle!.db, input.id);
        if (!asset) throw new Error(`Asset "${input.id}" not found`);
        return asset;
      },
      'assets:list': (input) => ({
        assets: listAssets(dbHandle!.db, input.includeTrashed ?? false),
      }),
      'assets:trash': (input) => {
        softDeleteAsset(dbHandle!.db, input.id);
        return { trashed: true as const };
      },
      'assets:restore': (input) => {
        restoreAsset(dbHandle!.db, input.id);
        return { restored: true as const };
      },
      'assets:purge': (input) => ({
        purged: purgeAsset(dbHandle!.db, appPaths.workspaceDir, input.id),
      }),
      'assets:move': (input) => ({
        moved: moveAssetsToFolder(dbHandle!.db, input.assetIds, input.folderId),
      }),
      'assets:relink': (input) => relinkAsset(dbHandle!.db, input.id, input.newPath),
      'folders:list': () => ({ folders: listFolders(dbHandle!.db) }),
      'folders:create': (input) => createFolder(dbHandle!.db, input.name, input.parentId),
      'folders:rename': (input) => renameFolder(dbHandle!.db, input.id, input.name),
      'folders:delete': (input) => {
        deleteFolder(dbHandle!.db, input.id);
        return { deleted: true as const };
      },
      'assets:search': (input) => searchAssets(dbHandle!.db, input),
      'assets:addTag': (input) => addTagToAsset(dbHandle!.db, input.assetId, input.tagName),
      'assets:removeTag': (input) => {
        removeTagFromAsset(dbHandle!.db, input.assetId, input.tagId);
        return { removed: true as const };
      },
      'assets:listTags': (input) => ({
        tags: input.assetId
          ? listAssetTags(dbHandle!.db, input.assetId)
          : listTags(dbHandle!.db),
      }),
      'assets:duplicates': () => ({ groups: findDuplicateGroups(dbHandle!.db) }),
      'assets:mergeDuplicates': (input) => ({
        merged: mergeDuplicateGroup(dbHandle!.db, input.keepId, input.removeIds),
      }),
      'assets:usages': (input) => ({
        usages: getAssetUsagesList(dbHandle!.db, input.assetId),
      }),
      'jobs:list': () => ({ jobs: jobRunner.queue.list() }),
      'jobs:cancel': (input) => ({ cancelled: jobRunner.cancel(input.id) }),
      'ai:listProviders': () => ({ providers: aiRegistry.listProviders() }),
      'ai:upsertProvider': (input) => aiRegistry.upsertProvider(input),
      'ai:deleteProvider': (input) => {
        aiRegistry.deleteProvider(input.id);
        return { deleted: true as const };
      },
      'ai:checkHealth': async (input) => {
        const provider = aiRegistry.listProviders().find((p) => p.id === input.id);
        if (!provider) {
          return { ok: false, checkedAt: Date.now(), message: 'Provider not found' };
        }
        const endpoint = String(provider.config['endpoint'] ?? '');
        let health;
        if (provider.adapter === 'ollama') {
          health = await new OllamaAdapter(provider.id, endpoint || 'http://localhost:11434').checkHealth();
        } else if (provider.adapter === 'llamacpp') {
          health = await new OpenAiCompatibleAdapter(provider.id, endpoint || 'http://localhost:8080').checkHealth();
        } else {
          health = {
            ok: false,
            checkedAt: Date.now(),
            message: 'Adapter not yet implemented (planned in Phase 5.x)',
          };
        }
        aiRegistry.recordHealth(input.id, health);
        return health;
      },
      'ai:listModels': async (input) => {
        const provider = aiRegistry.listProviders().find((p) => p.id === input.id);
        if (!provider) return { models: [] };
        const endpoint = String(provider.config['endpoint'] ?? '');
        if (provider.adapter === 'ollama') {
          return { models: await new OllamaAdapter(provider.id, endpoint || 'http://localhost:11434').listModels() };
        }
        if (provider.adapter === 'llamacpp') {
          return { models: await new OpenAiCompatibleAdapter(provider.id, endpoint || 'http://localhost:8080').listModels() };
        }
        return { models: [] };
      },
      'ai:testGeneration': async (input) => {
        const provider = aiRegistry.listProviders().find((p) => p.id === input.providerId);
        if (!provider) {
          return { ok: false, durationMs: 0, error: 'Provider not found' };
        }
        const endpoint = String(provider.config['endpoint'] ?? '');
        let llm: LlmProvider | null = null;
        if (provider.adapter === 'ollama') {
          llm = new OllamaAdapter(provider.id, endpoint || 'http://localhost:11434');
        } else if (provider.adapter === 'llamacpp') {
          llm = new OpenAiCompatibleAdapter(provider.id, endpoint || 'http://localhost:8080');
        }
        if (!llm) {
          return { ok: false, durationMs: 0, error: 'Adapter does not support LLM generation' };
        }
        const t0 = Date.now();
        const res = await llm.generateStructured({
          schema: z.object({ ok: z.boolean(), greeting: z.string() }),
          system: 'Return ONLY JSON: {"ok": true, "greeting": "..."}',
          user: 'Say hello to Biratech Reel Studio.',
          params: { model: input.model, temperature: 0.2, maxTokens: 128 },
        });
        return {
          ok: res.ok,
          durationMs: Date.now() - t0,
          ...(res.value !== undefined ? { output: res.value } : {}),
          ...(res.errorCode ? { error: res.errorCode } : {}),
        };
      },
      'strategy:listIdeas': (input) => ({
        ideas: ideasRepo.list(input.status),
      }),
      'strategy:generateIdeas': async (input) => {
        const provider = aiRegistry.listProviders().find((p) => p.id === input.providerId);
        if (!provider) throw new Error('AI provider not found');
        const endpoint = String(provider.config['endpoint'] ?? '');
        const llm: LlmProvider =
          provider.adapter === 'llamacpp'
            ? new OpenAiCompatibleAdapter(provider.id, endpoint || 'http://localhost:8080')
            : new OllamaAdapter(provider.id, endpoint || 'http://localhost:11434');

        const rejected = ideasRepo.getRecentRejectedReasons(5);
        const constraints =
          rejected.length > 0 ? `Avoid repeating rejected ideas: ${rejected.join('; ')}` : undefined;

        const { ideas, generationId } = await strategistService.plan(
          llm,
          input.model,
          brandService.getFull(),
          {
            goal: input.goal,
            count: input.count,
            ...(constraints ? { constraints } : {}),
          },
        );
        return { ideas: ideasRepo.createFromDrafts(ideas, generationId) };
      },
      'strategy:updateIdeaStatus': (input) =>
        ideasRepo.updateStatus(input.id, input.status, input.rejectReason),
      'scripts:list': () => ({ scripts: scriptsRepo.list() }),
      'scripts:get': (input) => {
        const res = scriptsRepo.get(input.id);
        if (!res) throw new Error(`Script "${input.id}" not found`);
        return res;
      },
      'scripts:create': (input) => scriptsRepo.create(input.title, input.content, input.ideaId),
      'scripts:saveVersion': (input) => scriptsRepo.saveNewVersion(input.scriptId, input.content),
      'scripts:lockVersion': (input) => scriptsRepo.lockVersion(input.versionId),
      'ai:listGenerations': (input) => ({
        generations: aiRegistry.listGenerations(input.limit).map((g) => ({
          id: g.id,
          kind: g.kind,
          providerId: g.provider_id,
          modelName: g.model_name,
          promptTemplateKey: g.prompt_template_key,
          valid: Boolean(g.valid),
          durationMs: g.duration_ms,
          createdAt: g.created_at,
        })),
      }),
      'prompts:list': (input) => ({ templates: promptService.list(input.key) }),
      'prompts:createVersion': (input) =>
        promptService.createVersion(input.key, input.kind, input.body, true),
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
