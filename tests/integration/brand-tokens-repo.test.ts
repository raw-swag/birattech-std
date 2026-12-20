import { existsSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { BrandService } from '@main/features/brand/service';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('BrandService tokens & logo import', () => {
  it('persists colors/fonts and imports a valid PNG logo into assets', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-brand-tokens-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'studio.db');
    const workspaceDir = join(dir, 'workspace');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new BrandService(handle.db, workspaceDir);
    service.repo.upsertColor({ name: 'Brand Navy', hex: '#0F2544', role: 'primary', sort: 0 });
    service.repo.upsertFont({ role: 'heading', family: 'Inter', assetId: null });

    // Minimal valid PNG header (12+ bytes)
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    const logo = service.importLogo('logo.png', pngHeader.toString('base64'));
    expect(existsSync(logo.storedPath)).toBe(true);

    const { tokens } = service.getTokens();
    expect(tokens.colors.primary).toBe('#0F2544');
    expect(tokens.fonts.heading).toBe('Inter');
    expect(tokens.logo?.assetId).toBe(logo.assetId);

    handle.close();
  });
});
