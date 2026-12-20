import { existsSync } from 'fs';
import type { Db } from '../../db/client';
import { hashFileSha256 } from './hash';

export async function relinkAsset(
  db: Db,
  id: string,
  newPath: string,
): Promise<{ relinked: true; hashMatch: boolean }> {
  if (!existsSync(newPath)) {
    throw new Error(`Relink target does not exist: "${newPath}"`);
  }

  const row = db.prepare('SELECT sha256 FROM assets WHERE id = ?').get(id) as
    | { sha256: string }
    | undefined;
  if (!row) {
    throw new Error(`Asset "${id}" not found`);
  }

  const newHash = await hashFileSha256(newPath);
  const hashMatch = newHash === row.sha256;

  db.prepare('UPDATE assets SET stored_path = ?, sha256 = ? WHERE id = ?').run(
    newPath,
    newHash,
    id,
  );

  return { relinked: true, hashMatch };
}
