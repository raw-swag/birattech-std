import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

export function listTags(db: Db): Array<{ id: string; name: string }> {
  return db.prepare('SELECT id, name FROM tags ORDER BY name ASC').all() as Array<{
    id: string;
    name: string;
  }>;
}

export function listAssetTags(db: Db, assetId: string): Array<{ id: string; name: string }> {
  return db
    .prepare(
      `SELECT t.id, t.name FROM tags t
       JOIN asset_tags at ON at.tag_id = t.id
       WHERE at.asset_id = ? ORDER BY t.name ASC`,
    )
    .all(assetId) as Array<{ id: string; name: string }>;
}

export function addTagToAsset(db: Db, assetId: string, tagName: string): { id: string; name: string } {
  const clean = tagName.trim().toLowerCase();
  let tag = db.prepare('SELECT id, name FROM tags WHERE name = ?').get(clean) as
    | { id: string; name: string }
    | undefined;

  if (!tag) {
    const id = createId();
    db.prepare('INSERT INTO tags (id, name) VALUES (?, ?)').run(id, clean);
    tag = { id, name: clean };
  }

  db.prepare('INSERT OR IGNORE INTO asset_tags (asset_id, tag_id) VALUES (?, ?)').run(
    assetId,
    tag.id,
  );
  return tag;
}

export function removeTagFromAsset(db: Db, assetId: string, tagId: string): void {
  db.prepare('DELETE FROM asset_tags WHERE asset_id = ? AND tag_id = ?').run(assetId, tagId);
}
