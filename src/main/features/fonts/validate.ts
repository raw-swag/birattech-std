import { createHash } from 'crypto';
import { mkdirSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

const MAX_FONT_BYTES = 15 * 1024 * 1024; // 15 MB

export type FontFormat = 'ttf' | 'otf' | 'woff2';

export function validateFontHeader(buffer: Buffer): { valid: boolean; format?: FontFormat; reason?: string } {
  if (buffer.length < 4) {
    return { valid: false, reason: 'File is too small to be a valid font.' };
  }
  if (buffer.length > MAX_FONT_BYTES) {
    return { valid: false, reason: 'Font file exceeds 15 MB limit.' };
  }

  const tag = buffer.subarray(0, 4).toString('ascii');
  const hex = buffer.subarray(0, 4).toString('hex');

  if (hex === '00010000' || tag === 'true') {
    return { valid: true, format: 'ttf' };
  }
  if (tag === 'OTTO') {
    return { valid: true, format: 'otf' };
  }
  if (tag === 'wOF2') {
    return { valid: true, format: 'woff2' };
  }

  return { valid: false, reason: 'Unsupported or corrupt font header (expected TTF, OTF, or WOFF2).' };
}

export function saveFontAsset(
  db: Db,
  workspaceDir: string,
  fileName: string,
  buffer: Buffer,
  licenseNote: string,
): { assetId: string; storedPath: string } {
  const check = validateFontHeader(buffer);
  if (!check.valid) {
    throw new Error(check.reason ?? 'Invalid font file');
  }

  const assetId = createId();
  const ext = extname(fileName) || `.${check.format ?? 'ttf'}`;
  const dir = join(workspaceDir, 'brand', 'fonts');
  mkdirSync(dir, { recursive: true });
  const storedPath = join(dir, `${assetId}${ext}`);
  writeFileSync(storedPath, buffer);

  const sha256 = createHash('sha256').update(buffer).digest('hex');
  db.prepare(
    `INSERT INTO assets (
      id, kind, display_name, stored_path, storage_mode, mime, size_bytes, sha256, meta, source, license_note, created_at
    ) VALUES (?, 'font', ?, ?, 'copied', ?, ?, ?, '{}', 'imported', ?, ?)`,
  ).run(
    assetId,
    fileName,
    storedPath,
    `font/${check.format ?? 'ttf'}`,
    buffer.length,
    sha256,
    licenseNote,
    Date.now(),
  );

  return { assetId, storedPath };
}
