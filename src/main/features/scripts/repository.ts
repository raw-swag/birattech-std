import { AppError } from '@shared/errors';
import { createId } from '@shared/ids';
import type { ScriptContent, ScriptScene } from '@shared/schemas/script';
import type { Db } from '../../db/client';

export interface ScriptRecord {
  id: string;
  ideaId: string | null;
  title: string;
  status: string;
  currentVersionId: string | null;
  createdAt: number;
}

export interface ScriptVersionRecord {
  id: string;
  scriptId: string;
  versionNo: number;
  hooks: string[];
  scenes: ScriptScene[];
  voiceover: string;
  cta: string;
  caption: string;
  hashtags: string[];
  generationId: string | null;
  locked: boolean;
  createdAt: number;
}

function toScript(r: Record<string, unknown>): ScriptRecord {
  return {
    id: String(r['id']),
    ideaId: r['idea_id'] === null ? null : String(r['idea_id']),
    title: String(r['title']),
    status: String(r['status']),
    currentVersionId: r['current_version_id'] === null ? null : String(r['current_version_id']),
    createdAt: Number(r['created_at']),
  };
}

function toVersion(r: Record<string, unknown>): ScriptVersionRecord {
  return {
    id: String(r['id']),
    scriptId: String(r['script_id']),
    versionNo: Number(r['version_no']),
    hooks: JSON.parse(String(r['hooks'] ?? '[]')) as string[],
    scenes: JSON.parse(String(r['scenes'] ?? '[]')) as ScriptScene[],
    voiceover: String(r['voiceover'] ?? ''),
    cta: String(r['cta'] ?? ''),
    caption: String(r['caption'] ?? ''),
    hashtags: JSON.parse(String(r['hashtags'] ?? '[]')) as string[],
    generationId: r['generation_id'] === null ? null : String(r['generation_id']),
    locked: Boolean(r['locked']),
    createdAt: Number(r['created_at']),
  };
}

export class ScriptsRepository {
  constructor(private readonly db: Db) {}

  list(): ScriptRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM scripts ORDER BY created_at DESC')
      .all() as Array<Record<string, unknown>>;
    return rows.map(toScript);
  }

  get(id: string): { script: ScriptRecord; versions: ScriptVersionRecord[] } | null {
    const row = this.db.prepare('SELECT * FROM scripts WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;

    const versions = (
      this.db
        .prepare('SELECT * FROM script_versions WHERE script_id = ? ORDER BY version_no DESC')
        .all(id) as Array<Record<string, unknown>>
    ).map(toVersion);

    return { script: toScript(row), versions };
  }

  create(title: string, content: ScriptContent, ideaId?: string, generationId?: string) {
    const scriptId = createId();
    const versionId = createId();
    const now = Date.now();

    this.db
      .prepare(
        "INSERT INTO scripts (id, idea_id, title, status, current_version_id, created_at) VALUES (?, ?, ?, 'draft', ?, ?)",
      )
      .run(scriptId, ideaId ?? null, title.trim(), versionId, now);

    this.db
      .prepare(
        `INSERT INTO script_versions (
          id, script_id, version_no, hooks, scenes, voiceover, cta, caption, hashtags, generation_id, locked, created_at
        ) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      )
      .run(
        versionId,
        scriptId,
        JSON.stringify(content.hooks),
        JSON.stringify(content.scenes),
        content.voiceover,
        content.cta,
        content.caption,
        JSON.stringify(content.hashtags),
        generationId ?? null,
        now,
      );

    return this.get(scriptId)!;
  }

  saveNewVersion(
    scriptId: string,
    content: ScriptContent,
    generationId?: string,
  ): ScriptVersionRecord {
    const existing = this.get(scriptId);
    if (!existing) {
      throw new AppError('NOT_FOUND', `Script "${scriptId}" not found`, scriptId);
    }

    const current = existing.versions.find((v) => v.id === existing.script.currentVersionId);
    if (current?.locked) {
      throw new AppError('FORBIDDEN', 'Locked script version cannot be modified.', scriptId);
    }

    const nextNo = (existing.versions[0]?.versionNo ?? 0) + 1;
    const versionId = createId();
    const now = Date.now();

    this.db
      .prepare(
        `INSERT INTO script_versions (
          id, script_id, version_no, hooks, scenes, voiceover, cta, caption, hashtags, generation_id, locked, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      )
      .run(
        versionId,
        scriptId,
        nextNo,
        JSON.stringify(content.hooks),
        JSON.stringify(content.scenes),
        content.voiceover,
        content.cta,
        content.caption,
        JSON.stringify(content.hashtags),
        generationId ?? null,
        now,
      );

    this.db
      .prepare('UPDATE scripts SET current_version_id = ? WHERE id = ?')
      .run(versionId, scriptId);

    const row = this.db.prepare('SELECT * FROM script_versions WHERE id = ?').get(versionId) as Record<
      string,
      unknown
    >;
    return toVersion(row);
  }

  lockVersion(versionId: string): ScriptVersionRecord {
    this.db.prepare('UPDATE script_versions SET locked = 1 WHERE id = ?').run(versionId);
    const row = this.db.prepare('SELECT * FROM script_versions WHERE id = ?').get(versionId) as
      | Record<string, unknown>
      | undefined;
    if (!row) throw new AppError('NOT_FOUND', `Version "${versionId}" not found`, versionId);
    return toVersion(row);
  }
}
