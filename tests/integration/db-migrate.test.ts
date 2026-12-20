import { existsSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { ActivityLogRepository, SettingsRepository } from '@main/db/repositories/settings';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('SQLite migrations and repositories', () => {
  it('migrates an empty DB, creates a pre-migration backup on reopen, and runs settings/activity CRUD', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-db-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'studio.db');
    const migrationsFolder = resolve(import.meta.dirname, '../../drizzle');

    // First open + migrate
    const handle1 = openDatabase(dbPath);
    const firstRun = runMigrations({
      sqlite: handle1.sqlite,
      db: handle1.db,
      dbPath,
      migrationsFolder,
    });
    expect(firstRun.backupPath).not.toBeNull();
    expect(existsSync(firstRun.backupPath!)).toBe(true);

    const settings = new SettingsRepository(handle1.db);
    settings.set('timezone', 'Asia/Kolkata', z.string());
    expect(settings.get('timezone', z.string())).toBe('Asia/Kolkata');

    settings.set('timezone', 'UTC', z.string());
    expect(settings.get('timezone', z.string())).toBe('UTC');

    const activity = new ActivityLogRepository(handle1.db);
    const actId = activity.record({
      type: 'settings.updated',
      entityType: 'settings',
      entityId: 'timezone',
      summary: 'Updated timezone to UTC',
    });
    expect(actId).toBeTruthy();
    expect(activity.recent(5).length).toBe(1);

    settings.delete('timezone');
    expect(settings.get('timezone', z.string())).toBeNull();

    handle1.close();

    // Reopen
    const handle2 = openDatabase(dbPath);
    const jm = handle2.sqlite.prepare('PRAGMA journal_mode;').get() as { journal_mode: string };
    const fk = handle2.sqlite.prepare('PRAGMA foreign_keys;').get() as { foreign_keys: number };
    expect(jm.journal_mode).toBe('wal');
    expect(fk.foreign_keys).toBe(1);
    handle2.close();
  });
});
