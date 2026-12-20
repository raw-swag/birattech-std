import type { Db } from '../../db/client';

export function recordUsages(db: Db, projectId: string, assetIds: string[]): void {
  const counts = new Map<string, number>();
  for (const id of assetIds) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }

  db.prepare('DELETE FROM asset_usages WHERE project_id = ?').run(projectId);
  const now = Date.now();
  for (const [assetId, clipCount] of counts.entries()) {
    db.prepare(
      `INSERT INTO asset_usages (asset_id, project_id, clip_count, last_seen_at)
       VALUES (?, ?, ?, ?)`,
    ).run(assetId, projectId, clipCount, now);
  }
}

export function getAssetUsagesList(
  db: Db,
  assetId: string,
): Array<{ projectId: string; clipCount: number; lastSeenAt: number }> {
  const rows = db
    .prepare('SELECT project_id, clip_count, last_seen_at FROM asset_usages WHERE asset_id = ?')
    .all(assetId) as Array<{ project_id: string; clip_count: number; last_seen_at: number }>;
  return rows.map((r) => ({
    projectId: r.project_id,
    clipCount: r.clip_count,
    lastSeenAt: r.last_seen_at,
  }));
}
