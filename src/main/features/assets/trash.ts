import type { AssetSummary } from '@shared/schemas/media-metadata';
import type { Db } from '../../db/client';
import { rowToAssetSummary } from './import';

export function getAssetById(db: Db, id: string): AssetSummary | null {
  const row = db.prepare('SELECT * FROM assets WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? rowToAssetSummary(row) : null;
}

export function listAssets(db: Db, includeTrashed = false): AssetSummary[] {
  const sql = includeTrashed
    ? 'SELECT * FROM assets ORDER BY created_at DESC'
    : 'SELECT * FROM assets WHERE deleted_at IS NULL ORDER BY created_at DESC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map(rowToAssetSummary);
}

export function softDeleteAsset(db: Db, id: string): void {
  db.prepare('UPDATE assets SET deleted_at = ? WHERE id = ?').run(Date.now(), id);
}

export function restoreAsset(db: Db, id: string): void {
  db.prepare('UPDATE assets SET deleted_at = NULL WHERE id = ?').run(id);
}
