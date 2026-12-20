import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { BrandService } from '@main/features/brand/service';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('BrandRepository & BrandService', () => {
  it('seeds only companyName Biratech with no invented facts, and supports CRUD + approval', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-brand-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'brand.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new BrandService(handle.db);
    const initial = service.getFull();
    expect(initial.profile.companyName).toBe('Biratech');
    expect(initial.facts.length).toBe(0);
    expect(initial.services.length).toBe(0);

    const fact = service.repo.upsertFact({
      statement: 'Ships Windows desktop software',
      sourceNote: 'Internal',
      category: 'product',
    });
    expect(fact.approved).toBe(false);
    expect(service.buildContext().includedFactIds).toEqual([]);

    const approved = service.repo.approveFact(fact.id, true);
    expect(approved.approved).toBe(true);
    expect(service.buildContext().includedFactIds).toEqual([fact.id]);

    service.repo.deleteFact(fact.id);
    expect(service.getFull().facts.length).toBe(0);

    handle.close();
  });
});
