import { existsSync, unlinkSync } from 'fs';
import { join, resolve } from 'path';
import type { Db } from '../../db/client';

export function getAssetUsages(db: Db, assetId: string): Array<{ projectId: string; clipCount: number }> {
  return db
    .prepare('SELECT project_id, clip_count FROM asset_usages WHERE asset_id = ?')
    .all(assetId) as Array<{ project_id: string; clip_count: number }> as unknown as Array<{
    projectId: string;
    clipCount: number;
  }>;
}

export function purgeAsset(db: Db, workspaceDir: string, id: string): boolean {
  const row = db
    .prepare('SELECT stored_path, storage_mode FROM assets WHERE id = ?')
    .get(id) as { stored_path: string; storage_mode: string } | undefined;

  if (!row) return false;

  // Referenced assets are NEVER deleted from disk — only unregistered
  if (row.storage_mode === 'copied') {
    const allowedRoot = resolve(join(workspaceDir, 'assets'));
    const targetPath = resolve(row.stored_path);
    if (targetPath.startsWith(allowedRoot) && existsSync(targetPath)) {
      unlinkSync(targetPath);
    }
  }

  db.prepare('DELETE FROM assets WHERE id = ?').run(id);
  return true;
}
