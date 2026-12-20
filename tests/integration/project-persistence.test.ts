import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { getProjectFilePath } from '@main/features/projects/files';
import { setLastCleanExit } from '@main/features/projects/recovery';
import { ProjectsService } from '@main/features/projects/service';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('ProjectsService persistence and recovery', () => {
  it('creates, renames, duplicates, trashes, restores, and recovers corrupt project.json from snapshot', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-proj-test-'));
    tempDirs.push(dir);

    const dbPath = join(dir, 'studio.db');
    const workspaceDir = join(dir, 'workspace');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new ProjectsService(handle.db, workspaceDir);
    const created = service.create('Biratech Intro');
    expect(service.list().length).toBe(1);

    const renamed = service.rename(created.id, 'Biratech Intro v2');
    expect(renamed.name).toBe('Biratech Intro v2');

    const dup = service.duplicate(created.id);
    expect(dup.name).toBe('Biratech Intro v2 (Copy)');
    expect(service.list().length).toBe(2);

    // Trash & restore
    service.trash(dup.id);
    expect(service.list().length).toBe(1);
    expect(service.list({ includeTrashed: true }).length).toBe(2);
    service.restore(dup.id);
    expect(service.list().length).toBe(2);

    // Corrupt project.json & recover from snapshot
    setLastCleanExit(handle.db, false);
    writeFileSync(getProjectFilePath(workspaceDir, created.id), '{corrupt json', 'utf8');

    const scan = service.recoveryScan();
    expect(scan.dirtyExit).toBe(true);
    expect(scan.items.length).toBe(1);
    expect(scan.items[0]?.recoverable).toBe(true);

    const recovered = service.recover(created.id);
    expect(recovered.recovered).toBe(true);
    expect(service.open(created.id).document.id).toBe(created.id);

    handle.close();
  });
});
