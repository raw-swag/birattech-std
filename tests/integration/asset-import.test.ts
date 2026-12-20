import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveMediaResponse } from '@main/app/media-response';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { importAssets } from '@main/features/assets/import';
import { softDeleteAsset } from '@main/features/assets/trash';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('asset import & rrs-media:// protocol', () => {
  it('imports file, detects sha256 duplicate, serves 206 Range, and denies traversal', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-assets-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'assets.db');
    const workspaceDir = join(dir, 'workspace');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const srcFile = join(dir, 'sample.png');
    const payload = Buffer.from('0123456789ABCDEF', 'utf8');
    writeFileSync(srcFile, payload);

    const first = await importAssets(handle.db, workspaceDir, [srcFile], {
      ffprobePath: 'non-existent-ffprobe',
    });
    expect(first[0]?.duplicate).toBe(false);
    const assetId = first[0]!.asset.id;

    // Duplicate import
    const second = await importAssets(handle.db, workspaceDir, [srcFile], {
      ffprobePath: 'non-existent-ffprobe',
    });
    expect(second[0]?.duplicate).toBe(true);
    expect(second[0]?.asset.id).toBe(assetId);

    // Range 206 response
    const rangeRes = resolveMediaResponse(handle.db, `rrs-media://asset/${assetId}`, 'bytes=0-3');
    expect(rangeRes.status).toBe(206);
    expect(rangeRes.headers.get('Content-Range')).toBe(`bytes 0-3/${payload.length}`);
    expect(await rangeRes.text()).toBe('0123');

    // Traversal denied
    const traversalRes = resolveMediaResponse(handle.db, 'rrs-media://asset/../../etc/passwd');
    expect(traversalRes.status).toBe(403);

    // Soft-delete hides from protocol
    softDeleteAsset(handle.db, assetId);
    const deletedRes = resolveMediaResponse(handle.db, `rrs-media://asset/${assetId}`);
    expect(deletedRes.status).toBe(404);

    handle.close();
  });
});
