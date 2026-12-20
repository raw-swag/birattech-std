import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

export interface AssetFolder {
  id: string;
  parentId: string | null;
  name: string;
}

export function listFolders(db: Db): AssetFolder[] {
  const rows = db.prepare('SELECT id, parent_id, name FROM asset_folders ORDER BY name ASC').all() as Array<{
    id: string;
    parent_id: string | null;
    name: string;
  }>;
  return rows.map((r) => ({ id: r.id, parentId: r.parent_id, name: r.name }));
}

export function createFolder(db: Db, name: string, parentId: string | null = null): AssetFolder {
  const id = createId();
  db.prepare('INSERT INTO asset_folders (id, parent_id, name) VALUES (?, ?, ?)').run(
    id,
    parentId,
    name.trim(),
  );
  return { id, parentId, name: name.trim() };
}

export function renameFolder(db: Db, id: string, name: string): AssetFolder {
  db.prepare('UPDATE asset_folders SET name = ? WHERE id = ?').run(name.trim(), id);
  const row = db.prepare('SELECT id, parent_id, name FROM asset_folders WHERE id = ?').get(id) as
    | { id: string; parent_id: string | null; name: string }
    | undefined;
  if (!row) throw new Error(`Folder "${id}" not found`);
  return { id: row.id, parentId: row.parent_id, name: row.name };
}

export function deleteFolder(db: Db, id: string): void {
  db.prepare('DELETE FROM asset_folders WHERE id = ?').run(id);
}

export function moveAssetsToFolder(db: Db, assetIds: string[], folderId: string | null): number {
  let moved = 0;
  for (const assetId of assetIds) {
    db.prepare('DELETE FROM asset_folder_items WHERE asset_id = ?').run(assetId);
    if (folderId !== null) {
      db.prepare('INSERT INTO asset_folder_items (asset_id, folder_id) VALUES (?, ?)').run(
        assetId,
        folderId,
      );
    }
    moved += 1;
  }
  return moved;
}
