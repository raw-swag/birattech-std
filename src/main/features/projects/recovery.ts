import type { Db } from '../../db/client';
import { atomicWriteJson, findLatestValidSnapshot, readProjectFile } from './files';
import type { ProjectsRepository } from './repository';

export interface RecoveryItem {
  projectId: string;
  name: string;
  reason: 'corrupt_main_file' | 'dirty_exit';
  recoverable: boolean;
  snapshotPath: string | null;
  error?: string;
}

export function getLastCleanExit(db: Db): boolean {
  const row = db
    .prepare("SELECT value FROM app_state WHERE key = 'last_clean_exit'")
    .get() as { value: string } | undefined;
  if (!row) return true;
  try {
    return JSON.parse(row.value) === true;
  } catch {
    return true;
  }
}

export function setLastCleanExit(db: Db, clean: boolean): void {
  db.prepare(
    `INSERT INTO app_state (key, value, updated_at) VALUES ('last_clean_exit', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(JSON.stringify(clean), Date.now());
}

export function scanForRecovery(
  db: Db,
  repo: ProjectsRepository,
  workspaceDir: string,
): { dirtyExit: boolean; items: RecoveryItem[] } {
  const dirtyExit = !getLastCleanExit(db);
  const all = repo.list({ includeArchived: true, includeTrashed: false });
  const items: RecoveryItem[] = [];

  for (const proj of all) {
    const full = repo.getById(proj.id);
    if (!full) continue;
    try {
      readProjectFile(full.projectFilePath);
    } catch (error) {
      const snap = findLatestValidSnapshot(workspaceDir, proj.id);
      items.push({
        projectId: proj.id,
        name: proj.name,
        reason: 'corrupt_main_file',
        recoverable: snap !== null,
        snapshotPath: snap?.path ?? null,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { dirtyExit, items };
}

export function recoverProjectFromSnapshot(
  repo: ProjectsRepository,
  workspaceDir: string,
  projectId: string,
): { recovered: boolean } {
  const full = repo.getById(projectId);
  if (!full) {
    throw new Error(`Project "${projectId}" not found`);
  }
  const snap = findLatestValidSnapshot(workspaceDir, projectId);
  if (!snap) {
    return { recovered: false };
  }
  atomicWriteJson(full.projectFilePath, snap.doc);
  return { recovered: true };
}
