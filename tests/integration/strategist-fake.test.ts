import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { AiProviderRegistry } from '@main/ai/registry';
import { FakeLlmProvider } from '@main/ai/testing/fakeProvider';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { StrategistService } from '@main/features/strategy/service';
import type { BrandFull } from '@shared/schemas/brand';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

const minimalBrand: BrandFull = {
  profile: {
    id: 'default',
    companyName: 'Biratech',
    website: '',
    voice: 'Practical and clear',
    writingStyle: 'Direct',
    targetAudience: 'Founders',
    ctaPreferences: ['DM us'],
    prohibitedClaims: [],
    prohibitedVisualStyles: [],
    updatedAt: 1000,
  },
  services: [{ id: 's1', brandId: 'default', name: 'Automation', description: '', sort: 0 }],
  personas: [],
  pillars: [],
  facts: [],
};

describe('StrategistService (FakeLlmProvider)', () => {
  it('refuses to run without minimum brand data', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-strat-empty-'));
    tempDirs.push(dir);
    const handle = openDatabase(join(dir, 'studio.db'));
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath: join(dir, 'studio.db'),
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new StrategistService(handle.db);
    const emptyBrand: BrandFull = {
      ...minimalBrand,
      profile: { ...minimalBrand.profile, voice: '', targetAudience: '' },
      services: [],
    };

    await expect(
      service.plan(new FakeLlmProvider(['{}']), 'fake', emptyBrand, { goal: 'Grow' }),
    ).rejects.toThrow(/minimum brand data/i);

    handle.close();
  });

  it('generates ideas, flags fabricated stats, and logs generation', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-strat-ok-'));
    tempDirs.push(dir);
    const handle = openDatabase(join(dir, 'studio.db'));
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath: join(dir, 'studio.db'),
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const fakeJson = JSON.stringify({
      ideas: [
        {
          title: 'Automate Invoices',
          objective: 'Leads',
          audience: 'Founders',
          pillar: 'Automation',
          hook: 'Save time with 200+ clients',
          mainMessage: 'Automate repetitive tasks.',
          durationSec: 30,
          scenes: ['Hook', 'Demo', 'CTA'],
          cta: 'DM us',
          productionRequirements: ['Screen recording'],
          rationale: 'High pain point',
          evidence: [],
        },
      ],
    });

    const service = new StrategistService(handle.db);
    const result = await service.plan(new FakeLlmProvider([fakeJson]), 'fake-model', minimalBrand, {
      goal: 'Generate leads',
      count: 1,
    });

    expect(result.ideas.length).toBe(1);
    expect(result.ideas[0]?.unverifiedClaims).toContain('200+ clients');

    const registry = new AiProviderRegistry(handle.db);
    expect(registry.listGenerations().length).toBe(1);

    handle.close();
  });
});
