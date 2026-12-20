import { z } from 'zod';
import { createId } from '@shared/ids';
import type { Db } from '../client';

export class SettingsRepository {
  constructor(private readonly db: Db) {}

  get<T>(key: string, schema: z.ZodType<T>): T | null {
    const row = this.db
      .prepare('SELECT value FROM app_settings WHERE key = ?')
      .get(key) as { value: string } | undefined;
    if (!row) return null;
    const raw = JSON.parse(row.value) as unknown;
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`Invalid setting value for "${key}": ${parsed.error.message}`);
    }
    return parsed.data;
  }

  set<T>(key: string, value: T, schema: z.ZodType<T>): void {
    const parsed = schema.parse(value);
    const now = Date.now();
    this.db
      .prepare(
        `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      )
      .run(key, JSON.stringify(parsed), now);
  }

  delete(key: string): void {
    this.db.prepare('DELETE FROM app_settings WHERE key = ?').run(key);
  }

  list(): Array<{ key: string; value: unknown; updatedAt: number }> {
    const rows = this.db
      .prepare('SELECT key, value, updated_at FROM app_settings')
      .all() as Array<{ key: string; value: string; updated_at: number }>;
    return rows.map((r) => ({
      key: r.key,
      value: JSON.parse(r.value) as unknown,
      updatedAt: r.updated_at,
    }));
  }
}

export class ActivityLogRepository {
  constructor(private readonly db: Db) {}

  record(input: {
    type: string;
    entityType: string;
    entityId: string;
    summary: string;
    details?: unknown;
  }): string {
    const id = createId();
    this.db
      .prepare(
        'INSERT INTO activity_log (id, at, type, entity_type, entity_id, summary, details) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        id,
        Date.now(),
        input.type,
        input.entityType,
        input.entityId,
        input.summary,
        input.details !== undefined ? JSON.stringify(input.details) : null,
      );
    return id;
  }

  recent(limit = 50) {
    return this.db
      .prepare('SELECT id, at, type, entity_type, entity_id, summary, details FROM activity_log ORDER BY at DESC LIMIT ?')
      .all(limit) as Array<{
      id: string;
      at: number;
      type: string;
      entity_type: string;
      entity_id: string;
      summary: string;
      details: string | null;
    }>;
  }
}
