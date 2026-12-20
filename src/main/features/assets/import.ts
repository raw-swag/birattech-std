import { copyFileSync, existsSync, mkdirSync, statSync } from 'fs';
import { basename, extname, join } from 'path';
import { createId } from '@shared/ids';
import type { AssetSummary } from '@shared/schemas/media-metadata';
import type { Db } from '../../db/client';
import { probeMediaFile } from '../media/ffprobe';
import { hashFileSha256 } from './hash';

function inferKindAndMime(filePath: string): {
  kind: AssetSummary['kind'];
  mime: string;
} {
  const ext = extname(filePath).toLowerCase();
  if (['.mp4', '.mov', '.webm', '.mkv'].includes(ext)) {
    return { kind: 'video', mime: ext === '.webm' ? 'video/webm' : 'video/mp4' };
  }
  if (['.mp3', '.wav', '.aac', '.m4a', '.ogg'].includes(ext)) {
    return { kind: 'audio', mime: ext === '.wav' ? 'audio/wav' : 'audio/mpeg' };
  }
  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
    return {
      kind: 'image',
      mime: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg',
    };
  }
  return { kind: 'other', mime: 'application/octet-stream' };
}

export function rowToAssetSummary(row: Record<string, unknown>): AssetSummary {
  return {
    id: String(row['id']),
    kind: String(row['kind']) as AssetSummary['kind'],
    displayName: String(row['display_name']),
    storedPath: String(row['stored_path']),
    storageMode: (String(row['storage_mode']) as 'copied' | 'referenced') ?? 'copied',
    mime: String(row['mime']),
    sizeBytes: Number(row['size_bytes']),
    sha256: String(row['sha256']),
    width: row['width'] === null || row['width'] === undefined ? null : Number(row['width']),
    height: row['height'] === null || row['height'] === undefined ? null : Number(row['height']),
    durationMs:
      row['duration_ms'] === null || row['duration_ms'] === undefined
        ? null
        : Number(row['duration_ms']),
    fps: row['fps'] === null || row['fps'] === undefined ? null : Number(row['fps']),
    codec: row['codec'] === null || row['codec'] === undefined ? null : String(row['codec']),
    hasAudio:
      row['has_audio'] === null || row['has_audio'] === undefined
        ? null
        : Boolean(row['has_audio']),
    createdAt: Number(row['created_at']),
    deletedAt:
      row['deleted_at'] === null || row['deleted_at'] === undefined
        ? null
        : Number(row['deleted_at']),
  };
}

export async function importAssets(
  db: Db,
  workspaceDir: string,
  filePaths: string[],
  options: { storageMode?: 'copied' | 'referenced'; ffprobePath?: string } = {},
): Promise<Array<{ asset: AssetSummary; duplicate: boolean }>> {
  const storageMode = options.storageMode ?? 'copied';
  const results: Array<{ asset: AssetSummary; duplicate: boolean }> = [];

  for (const srcPath of filePaths) {
    if (!existsSync(srcPath)) {
      throw new Error(`Source file does not exist: "${srcPath}"`);
    }

    const stats = statSync(srcPath);
    const sha256 = await hashFileSha256(srcPath);

    const existing = db
      .prepare('SELECT * FROM assets WHERE sha256 = ? AND deleted_at IS NULL LIMIT 1')
      .get(sha256) as Record<string, unknown> | undefined;

    if (existing) {
      results.push({ asset: rowToAssetSummary(existing), duplicate: true });
      continue;
    }

    const id = createId();
    const displayName = basename(srcPath);
    const { kind, mime } = inferKindAndMime(srcPath);

    let storedPath = srcPath;
    if (storageMode === 'copied') {
      const assetsDir = join(workspaceDir, 'assets');
      mkdirSync(assetsDir, { recursive: true });
      storedPath = join(assetsDir, `${id}${extname(srcPath)}`);
      copyFileSync(srcPath, storedPath);
    }

    const meta = await probeMediaFile(storedPath, options.ffprobePath);
    const now = Date.now();

    db.prepare(
      `INSERT INTO assets (
        id, kind, display_name, stored_path, original_path, storage_mode, mime, size_bytes, sha256,
        width, height, duration_ms, fps, codec, has_audio, meta, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', 'imported', ?)`,
    ).run(
      id,
      kind,
      displayName,
      storedPath,
      srcPath,
      storageMode,
      mime,
      stats.size,
      sha256,
      meta?.width ?? null,
      meta?.height ?? null,
      meta?.durationMs ?? null,
      meta?.fps ?? null,
      meta?.codec ?? null,
      meta?.hasAudio === null || meta?.hasAudio === undefined ? null : meta.hasAudio ? 1 : 0,
      now,
    );

    const inserted = db.prepare('SELECT * FROM assets WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    results.push({ asset: rowToAssetSummary(inserted), duplicate: false });
  }

  return results;
}
