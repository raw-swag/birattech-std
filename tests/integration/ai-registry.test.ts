import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { AiProviderRegistry } from '@main/ai/registry';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('AiProviderRegistry', () => {
  it('persists providers, health checks, and generation logs', () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-ai-reg-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'studio.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const registry = new AiProviderRegistry(handle.db);
    const created = registry.upsertProvider({
      kind: 'llm',
      adapter: 'ollama',
      name: 'Local Ollama',
      config: { endpoint: 'http://localhost:11434' },
      enabled: true,
    });
    expect(created.lastHealthOk).toBeNull();

    registry.recordHealth(created.id, { ok: true, checkedAt: 12345 });
    const updated = registry.listProviders().find((p) => p.id === created.id);
    expect(updated?.lastHealthOk).toBe(true);

    registry.recordGeneration({
      kind: 'idea',
      providerId: created.id,
      modelName: 'llama3',
      promptTemplateKey: 'ideas.v1',
      promptVersion: 1,
      inputPayload: { topic: 'reels' },
      outputPayload: { title: 'Test' },
      valid: true,
      durationMs: 120,
    });
    expect(registry.listGenerations().length).toBe(1);

    registry.deleteProvider(created.id);
    expect(registry.listProviders().length).toBe(0);

    handle.close();
  });
});
