import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase, withTransaction } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { findDuplicateGroups, mergeDuplicateGroup } from '@main/features/assets/duplicates';
import { sanitizeFtsQuery, searchAssets } from '@main/features/assets/search';
import { addTagToAsset, listAssetTags } from '@main/features/assets/tags';
import { getAssetUsagesList, recordUsages } from '@main/features/assets/usage';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Asset FTS5 search, tags, duplicates & usage', () => {
  it('syncs FTS5 triggers, sanitizes malformed queries, merges duplicates preserving usages, and searches 5k rows < 100ms', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-search-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'studio.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    // Insert 2 duplicate assets with same sha256
    const insertStmt = handle.db.prepare(
      `INSERT INTO assets (
        id, kind, display_name, stored_path, storage_mode, mime, size_bytes, sha256,
        width, height, meta, source, created_at
      ) VALUES (?, ?, ?, ?, 'copied', ?, 1024, ?, ?, ?, '{}', 'imported', ?)`,
    );

    insertStmt.run('a1', 'video', 'Biratech Intro Clip', '/a1.mp4', 'video/mp4', 'dup-hash', 1080, 1920, 1000);
    insertStmt.run('a2', 'video', 'Biratech Intro Copy', '/a2.mp4', 'video/mp4', 'dup-hash', 1080, 1920, 1001);

    addTagToAsset(handle.db, 'a1', 'intro');
    expect(listAssetTags(handle.db, 'a1')[0]?.name).toBe('intro');

    recordUsages(handle.db, 'proj-1', ['a2', 'a2']);
    expect(getAssetUsagesList(handle.db, 'a2')[0]?.clipCount).toBe(2);

    const dupGroups = findDuplicateGroups(handle.db);
    expect(dupGroups.length).toBe(1);
    expect(mergeDuplicateGroup(handle.db, 'a1', ['a2'])).toBe(1);
    expect(getAssetUsagesList(handle.db, 'a1')[0]?.clipCount).toBe(2);

    // Malformed FTS query must not throw
    expect(sanitizeFtsQuery('*** "" OR (((')).toBe('"OR"*');
    const searchRes = searchAssets(handle.db, { q: 'Biratech', tag: 'intro', orientation: 'portrait' });
    expect(searchRes.total).toBe(1);
    expect(searchRes.assets[0]?.id).toBe('a1');

    // Insert 5,000 synthetic rows and measure FTS5 search latency
    withTransaction(handle.sqlite, () => {
      for (let i = 0; i < 5000; i++) {
        insertStmt.run(
          `bulk-${i}`,
          'image',
          i === 4242 ? 'TargetSpecialAsset.png' : `StockAsset-${i}.png`,
          `/bulk-${i}.png`,
          'image/png',
          `hash-${i}`,
          1080,
          1920,
          2000 + i,
        );
      }
    });

    const t0 = performance.now();
    const bench = searchAssets(handle.db, { q: 'TargetSpecialAsset' });
    const elapsedMs = performance.now() - t0;

    expect(bench.total).toBe(1);
    expect(bench.assets[0]?.id).toBe('bulk-4242');
    expect(elapsedMs).toBeLessThan(100);

    handle.close();
  });
});
