import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { purgeAsset } from '@main/features/assets/delete';
import { createFolder, listFolders, moveAssetsToFolder, renameFolder } from '@main/features/assets/folders';
import { importAssets } from '@main/features/assets/import';
import { relinkAsset } from '@main/features/assets/relink';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('Asset Library backend ops', () => {
  it('supports folders, move, referenced-asset safe purge, and relink hash check', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-lib-test-'));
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

    const folder = createFolder(handle.db, 'B-Roll');
    renameFolder(handle.db, folder.id, 'B-Roll HD');
    expect(listFolders(handle.db)[0]?.name).toBe('B-Roll HD');

    const refFile = join(dir, 'ref-video.mp4');
    writeFileSync(refFile, Buffer.from('video-bytes-1'));

    const res = await importAssets(handle.db, workspaceDir, [refFile], {
      storageMode: 'referenced',
      ffprobePath: 'non-existent-ffprobe',
    });
    const assetId = res[0]!.asset.id;

    expect(moveAssetsToFolder(handle.db, [assetId], folder.id)).toBe(1);

    // Relink with different content -> hashMatch: false
    const newRefFile = join(dir, 'ref-video-v2.mp4');
    writeFileSync(newRefFile, Buffer.from('video-bytes-2'));
    const relinkRes = await relinkAsset(handle.db, assetId, newRefFile);
    expect(relinkRes.hashMatch).toBe(false);

    // Purging referenced asset must NOT delete original file on disk
    expect(purgeAsset(handle.db, workspaceDir, assetId)).toBe(true);
    expect(existsSync(newRefFile)).toBe(true);

    handle.close();
  });
});
