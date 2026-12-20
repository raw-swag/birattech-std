import type { AssetSummary } from '@shared/schemas/media-metadata';
import { withTransaction, type Db } from '../../db/client';
import { rowToAssetSummary } from './import';

export interface DuplicateGroup {
  sha256: string;
  assets: AssetSummary[];
}

export function findDuplicateGroups(db: Db): DuplicateGroup[] {
  const dupHashes = db
    .prepare(
      'SELECT sha256 FROM assets WHERE deleted_at IS NULL GROUP BY sha256 HAVING COUNT(*) > 1',
    )
    .all() as Array<{ sha256: string }>;

  return dupHashes.map(({ sha256 }) => {
    const rows = db
      .prepare('SELECT * FROM assets WHERE sha256 = ? AND deleted_at IS NULL ORDER BY created_at ASC')
      .all(sha256) as Array<Record<string, unknown>>;
    return { sha256, assets: rows.map(rowToAssetSummary) };
  });
}

export function mergeDuplicateGroup(db: Db, keepId: string, removeIds: string[]): number {
  return withTransaction(db, () => {
    const now = Date.now();
    let merged = 0;
    for (const oldId of removeIds) {
      if (oldId === keepId) continue;

      const usages = db
        .prepare('SELECT project_id, clip_count FROM asset_usages WHERE asset_id = ?')
        .all(oldId) as Array<{ project_id: string; clip_count: number }>;

      for (const u of usages) {
        db.prepare(
          `INSERT INTO asset_usages (asset_id, project_id, clip_count, last_seen_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(asset_id, project_id) DO UPDATE SET
             clip_count = asset_usages.clip_count + excluded.clip_count,
             last_seen_at = excluded.last_seen_at`,
        ).run(keepId, u.project_id, u.clip_count, now);
      }

      db.prepare('DELETE FROM asset_usages WHERE asset_id = ?').run(oldId);
      db.prepare('UPDATE assets SET deleted_at = ? WHERE id = ?').run(now, oldId);
      merged += 1;
    }
    return merged;
  });
}
