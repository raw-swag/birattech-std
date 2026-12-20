import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { PromptService } from '@main/features/prompts/service';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('PromptService versioning & pack import/export', () => {
  it('validates placeholders, versions templates, activates, and roundtrips prompt packs', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-prompt-test-'));
    tempDirs.push(dir);
    const handle = openDatabase(join(dir, 'studio.db'));
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath: join(dir, 'studio.db'),
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new PromptService(handle.db);
    expect(() =>
      service.createVersion('strategist.plan', 'strategist', 'Bad {{unknownVar}}'),
    ).toThrow(/Unknown prompt placeholder/);

    const v1 = service.createVersion('strategist.plan', 'strategist', 'Goal: {{goal}}');
    const v2 = service.createVersion('strategist.plan', 'strategist', 'Goal v2: {{goal}}');
    expect(v2.version).toBe(2);
    expect(v2.active).toBe(true);

    service.activate(v1.id);
    const list = service.list('strategist.plan');
    expect(list.find((t) => t.id === v1.id)?.active).toBe(true);

    const exported = service.exportPack();
    const importedCount = service.importPack(exported);
    expect(importedCount).toBe(1);

    handle.close();
  });
});
