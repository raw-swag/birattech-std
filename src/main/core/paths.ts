import { mkdirSync } from 'fs';
import { join, win32 } from 'path';

export interface AppPaths {
  appDataDir: string;
  logsDir: string;
  workspaceDir: string;
  tempDir: string;
}

export interface ResolvePathsInput {
  appDataDir: string;
  documentsDir: string;
  tempDir: string;
  useWin32?: boolean;
}

export function resolveAppPaths(input: ResolvePathsInput): AppPaths {
  const pathImpl = input.useWin32 ? win32 : { join };
  const appDataRoot = pathImpl.join(input.appDataDir, 'Biratech Reel Studio');
  return {
    appDataDir: appDataRoot,
    logsDir: pathImpl.join(appDataRoot, 'logs'),
    workspaceDir: pathImpl.join(input.documentsDir, 'Biratech Reel Studio'),
    tempDir: pathImpl.join(input.tempDir, 'biratech-reel-studio'),
  };
}

export function ensureAppDirectories(paths: AppPaths): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const dir of [paths.appDataDir, paths.logsDir, paths.workspaceDir, paths.tempDir]) {
    try {
      mkdirSync(dir, { recursive: true });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`Failed to create directory "${dir}": ${msg}`);
    }
  }
  return { ok: errors.length === 0, errors };
}
