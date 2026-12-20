import { createHash } from 'crypto';
import { createId } from '@shared/ids';
import type { Db } from '../db/client';
import type { ProviderHealth, ProviderKind } from './types';

export interface AiProviderRecord {
  id: string;
  kind: ProviderKind;
  adapter: string;
  name: string;
  config: Record<string, unknown>;
  enabled: boolean;
  lastHealthAt: number | null;
  lastHealthOk: boolean | null;
}

export class AiProviderRegistry {
  constructor(private readonly db: Db) {}

  listProviders(): AiProviderRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM ai_providers ORDER BY kind ASC, name ASC')
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r['id']),
      kind: String(r['kind']) as ProviderKind,
      adapter: String(r['adapter']),
      name: String(r['name']),
      config: JSON.parse(String(r['config'] ?? '{}')) as Record<string, unknown>,
      enabled: Boolean(r['enabled']),
      lastHealthAt: r['last_health_at'] === null ? null : Number(r['last_health_at']),
      lastHealthOk:
        r['last_health_ok'] === null || r['last_health_ok'] === undefined
          ? null
          : Boolean(r['last_health_ok']),
    }));
  }

  upsertProvider(input: {
    id?: string | undefined;
    kind: ProviderKind;
    adapter: string;
    name: string;
    config: Record<string, unknown>;
    enabled: boolean;
  }): AiProviderRecord {
    const id = input.id ?? createId();
    this.db
      .prepare(
        `INSERT INTO ai_providers (id, kind, adapter, name, config, enabled)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           kind = excluded.kind, adapter = excluded.adapter, name = excluded.name,
           config = excluded.config, enabled = excluded.enabled`,
      )
      .run(id, input.kind, input.adapter, input.name, JSON.stringify(input.config), input.enabled ? 1 : 0);

    return this.listProviders().find((p) => p.id === id)!;
  }

  deleteProvider(id: string): void {
    this.db.prepare('DELETE FROM ai_providers WHERE id = ?').run(id);
  }

  recordHealth(id: string, health: ProviderHealth): void {
    this.db
      .prepare('UPDATE ai_providers SET last_health_at = ?, last_health_ok = ? WHERE id = ?')
      .run(health.checkedAt, health.ok ? 1 : 0, id);
  }

  recordGeneration(input: {
    kind: string;
    providerId: string;
    modelName: string;
    promptTemplateKey: string;
    promptVersion: number;
    inputPayload: unknown;
    outputPayload: unknown;
    valid: boolean;
    validationErrors?: unknown;
    durationMs: number;
  }): string {
    const id = createId();
    const inputHash = createHash('sha256')
      .update(JSON.stringify(input.inputPayload ?? {}))
      .digest('hex');

    this.db
      .prepare(
        `INSERT INTO ai_generations (
          id, kind, provider_id, model_name, prompt_template_key, prompt_version,
          input_hash, input, output, valid, validation_errors, duration_ms, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        input.kind,
        input.providerId,
        input.modelName,
        input.promptTemplateKey,
        input.promptVersion,
        inputHash,
        JSON.stringify(input.inputPayload ?? {}),
        JSON.stringify(input.outputPayload ?? {}),
        input.valid ? 1 : 0,
        input.validationErrors !== undefined ? JSON.stringify(input.validationErrors) : null,
        input.durationMs,
        Date.now(),
      );
    return id;
  }

  listGenerations(limit = 50) {
    return this.db
      .prepare('SELECT id, kind, provider_id, model_name, prompt_template_key, valid, duration_ms, created_at FROM ai_generations ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Array<{
      id: string;
      kind: string;
      provider_id: string;
      model_name: string;
      prompt_template_key: string;
      valid: number;
      duration_ms: number;
      created_at: number;
    }>;
  }
}
