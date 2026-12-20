import type { AssetSummary } from '@shared/schemas/media-metadata';
import type { Db } from '../../db/client';
import { rowToAssetSummary } from './import';

export interface AssetSearchQuery {
  q?: string | undefined;
  kind?: string | undefined;
  tag?: string | undefined;
  orientation?: 'portrait' | 'landscape' | 'square' | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
}

export function sanitizeFtsQuery(raw: string): string {
  const tokens = raw
    .trim()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-zA-Z0-9_-]/g, ''))
    .filter(Boolean);
  if (tokens.length === 0) return '';
  return tokens.map((t) => `"${t}"*`).join(' ');
}

export function searchAssets(
  db: Db,
  query: AssetSearchQuery,
): { assets: AssetSummary[]; total: number } {
  const joins: string[] = [];
  const where: string[] = ['a.deleted_at IS NULL'];
  const params: Array<string | number> = [];

  const fts = query.q ? sanitizeFtsQuery(query.q) : '';
  if (fts) {
    const terms = fts
      .split(/\s+/)
      .map((t) => t.replace(/["*]/g, '').toLowerCase())
      .filter(Boolean);
    for (const term of terms) {
      const pattern = `%${term}%`;
      where.push(
        "(LOWER(a.display_name) LIKE ? OR LOWER(COALESCE(a.license_note, '')) LIKE ? OR LOWER(a.mime) LIKE ?)",
      );
      params.push(pattern, pattern, pattern);
    }
  }

  if (query.kind) {
    where.push('a.kind = ?');
    params.push(query.kind);
  }

  if (query.tag) {
    joins.push('JOIN asset_tags at ON at.asset_id = a.id JOIN tags t ON t.id = at.tag_id');
    where.push('t.name = ?');
    params.push(query.tag.trim().toLowerCase());
  }

  if (query.orientation === 'portrait') {
    where.push('a.height > a.width');
  } else if (query.orientation === 'landscape') {
    where.push('a.width > a.height');
  } else if (query.orientation === 'square') {
    where.push('a.width = a.height AND a.width IS NOT NULL');
  }

  const fromClause = `FROM assets a ${joins.join(' ')} WHERE ${where.join(' AND ')}`;
  const countRow = db
    .prepare(`SELECT COUNT(DISTINCT a.id) as cnt ${fromClause}`)
    .get(...params) as { cnt: number };

  const limit = Math.max(1, Math.min(200, query.limit ?? 50));
  const offset = Math.max(0, query.offset ?? 0);

  const rows = db
    .prepare(`SELECT DISTINCT a.* ${fromClause} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset) as Array<Record<string, unknown>>;

  return {
    assets: rows.map(rowToAssetSummary),
    total: Number(countRow.cnt ?? 0),
  };
}
