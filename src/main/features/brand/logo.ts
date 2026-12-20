import { createHash } from 'crypto';
import { mkdirSync, writeFileSync } from 'fs';
import { extname, join } from 'path';
import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

const MAX_LOGO_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageHeader(buffer: Buffer): { valid: boolean; mime?: string; reason?: string } {
  if (buffer.length < 12) {
    return { valid: false, reason: 'File is too small to be a valid image.' };
  }
  if (buffer.length > MAX_LOGO_BYTES) {
    return { valid: false, reason: 'Logo image exceeds 10 MB limit.' };
  }

  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { valid: true, mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mime: 'image/jpeg' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { valid: true, mime: 'image/webp' };
  }

  return { valid: false, reason: 'Unsupported or corrupt image (expected PNG, JPEG, or WebP).' };
}

export function saveLogoAsset(
  db: Db,
  workspaceDir: string,
  fileName: string,
  buffer: Buffer,
): { assetId: string; storedPath: string } {
  const check = validateImageHeader(buffer);
  if (!check.valid || !check.mime) {
    throw new Error(check.reason ?? 'Invalid image file');
  }

  const assetId = createId();
  const ext = extname(fileName) || '.png';
  const dir = join(workspaceDir, 'brand', 'logo');
  mkdirSync(dir, { recursive: true });
  const storedPath = join(dir, `${assetId}${ext}`);
  writeFileSync(storedPath, buffer);

  const sha256 = createHash('sha256').update(buffer).digest('hex');
  db.prepare(
    `INSERT INTO assets (
      id, kind, display_name, stored_path, storage_mode, mime, size_bytes, sha256, meta, source, created_at
    ) VALUES (?, 'logo', ?, ?, 'copied', ?, ?, ?, '{}', 'imported', ?)`,
  ).run(assetId, fileName, storedPath, check.mime, buffer.length, sha256, Date.now());

  db.prepare('UPDATE brand_profile SET logo_asset_id = ?, updated_at = ? WHERE id = ?').run(
    assetId,
    Date.now(),
    'default',
  );

  return { assetId, storedPath };
}
