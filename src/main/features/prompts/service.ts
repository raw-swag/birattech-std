import { z } from 'zod';
import { AppError } from '@shared/errors';
import { createId } from '@shared/ids';
import type { Db } from '../../db/client';

export const ALLOWED_PLACEHOLDERS = [
  'brandContext',
  'goal',
  'count',
  'constraints',
  'scriptSummary',
] as const;

export function validatePromptPlaceholders(
  body: string,
  allowed: readonly string[] = ALLOWED_PLACEHOLDERS,
): void {
  const matches = body.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) ?? [];
  for (const m of matches) {
    const key = m.slice(2, -2);
    if (!allowed.includes(key)) {
      throw new AppError('VALIDATION_ERROR', `Unknown prompt placeholder: "{{${key}}}"`, key);
    }
  }
}

export const PromptPackSchema = z.object({
  version: z.literal(1),
  templates: z.array(
    z.object({
      key: z.string().min(1),
      kind: z.string().min(1),
      body: z.string().min(1),
    }),
  ),
});

export interface PromptTemplateRecord {
  id: string;
  key: string;
  version: number;
  kind: string;
  body: string;
  active: boolean;
  createdAt: number;
}

export class PromptService {
  constructor(private readonly db: Db) {}

  list(key?: string): PromptTemplateRecord[] {
    const sql = key
      ? 'SELECT * FROM prompt_templates WHERE key = ? ORDER BY version DESC'
      : 'SELECT * FROM prompt_templates ORDER BY key ASC, version DESC';
    const rows = (key ? this.db.prepare(sql).all(key) : this.db.prepare(sql).all()) as Array<
      Record<string, unknown>
    >;
    return rows.map((r) => ({
      id: String(r['id']),
      key: String(r['key']),
      version: Number(r['version']),
      kind: String(r['kind']),
      body: String(r['body']),
      active: Boolean(r['active']),
      createdAt: Number(r['created_at']),
    }));
  }

  createVersion(key: string, kind: string, body: string, activate = true): PromptTemplateRecord {
    validatePromptPlaceholders(body);
    const existing = this.list(key);
    const nextVersion = (existing[0]?.version ?? 0) + 1;
    const id = createId();
    const now = Date.now();

    if (activate) {
      this.db.prepare('UPDATE prompt_templates SET active = 0 WHERE key = ?').run(key);
    }

    this.db
      .prepare(
        'INSERT INTO prompt_templates (id, key, version, kind, body, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(id, key, nextVersion, kind, body, activate ? 1 : 0, now);

    return this.list(key).find((t) => t.id === id)!;
  }

  activate(id: string): PromptTemplateRecord {
    const row = this.db.prepare('SELECT key FROM prompt_templates WHERE id = ?').get(id) as
      | { key: string }
      | undefined;
    if (!row) throw new AppError('NOT_FOUND', `Prompt template "${id}" not found`, id);

    this.db.prepare('UPDATE prompt_templates SET active = 0 WHERE key = ?').run(row.key);
    this.db.prepare('UPDATE prompt_templates SET active = 1 WHERE id = ?').run(id);
    return this.list(row.key).find((t) => t.id === id)!;
  }

  exportPack(): string {
    const active = this.list().filter((t) => t.active);
    return JSON.stringify(
      {
        version: 1,
        templates: active.map((t) => ({ key: t.key, kind: t.kind, body: t.body })),
      },
      null,
      2,
    );
  }

  importPack(jsonText: string): number {
    const parsed = PromptPackSchema.parse(JSON.parse(jsonText));
    let count = 0;
    for (const tpl of parsed.templates) {
      this.createVersion(tpl.key, tpl.kind, tpl.body, true);
      count += 1;
    }
    return count;
  }
}
