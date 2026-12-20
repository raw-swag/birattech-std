import { createId } from '@shared/ids';
import type { Db } from '../../db/client';
import type { IdeaDraft } from './schemas';
import { scoreIdea, type ScoreBreakdown } from './scoring';

export type IdeaStatus = 'suggested' | 'accepted' | 'rejected' | 'edited' | 'produced';

export interface IdeaRecord {
  id: string;
  title: string;
  objective: string;
  audience: string;
  pillarId: string | null;
  hook: string;
  mainMessage: string;
  durationS: number;
  scenes: string[];
  cta: string;
  productionRequirements: string[];
  priorityScore: number;
  scoreBreakdown: ScoreBreakdown;
  rationale: string;
  evidence: string[];
  status: IdeaStatus;
  rejectReason: string | null;
  generationId: string | null;
  createdAt: number;
  updatedAt: number;
}

function toRecord(r: Record<string, unknown>): IdeaRecord {
  return {
    id: String(r['id']),
    title: String(r['title']),
    objective: String(r['objective']),
    audience: String(r['audience']),
    pillarId: r['pillar_id'] === null ? null : String(r['pillar_id']),
    hook: String(r['hook']),
    mainMessage: String(r['main_message']),
    durationS: Number(r['duration_s']),
    scenes: JSON.parse(String(r['scenes'] ?? '[]')) as string[],
    cta: String(r['cta']),
    productionRequirements: JSON.parse(String(r['production_requirements'] ?? '[]')) as string[],
    priorityScore: Number(r['priority_score'] ?? 0),
    scoreBreakdown: JSON.parse(String(r['score_breakdown'] ?? '{}')) as ScoreBreakdown,
    rationale: String(r['rationale']),
    evidence: JSON.parse(String(r['evidence'] ?? '[]')) as string[],
    status: String(r['status']) as IdeaStatus,
    rejectReason: r['reject_reason'] === null ? null : String(r['reject_reason']),
    generationId: r['generation_id'] === null ? null : String(r['generation_id']),
    createdAt: Number(r['created_at']),
    updatedAt: Number(r['updated_at']),
  };
}

export class IdeasRepository {
  constructor(private readonly db: Db) {}

  list(status?: IdeaStatus): IdeaRecord[] {
    const sql = status
      ? 'SELECT * FROM ideas WHERE status = ? ORDER BY priority_score DESC, created_at DESC'
      : 'SELECT * FROM ideas ORDER BY priority_score DESC, created_at DESC';
    const rows = (status ? this.db.prepare(sql).all(status) : this.db.prepare(sql).all()) as Array<
      Record<string, unknown>
    >;
    return rows.map(toRecord);
  }

  createFromDrafts(drafts: IdeaDraft[], generationId: string): IdeaRecord[] {
    const recentTitles = this.list()
      .slice(0, 20)
      .map((i) => i.title);
    const now = Date.now();
    const created: IdeaRecord[] = [];

    for (const draft of drafts) {
      const id = createId();
      const { priorityScore, breakdown } = scoreIdea(draft, recentTitles);
      this.db
        .prepare(
          `INSERT INTO ideas (
            id, title, objective, audience, pillar_id, hook, main_message, duration_s,
            scenes, cta, production_requirements, priority_score, score_breakdown,
            rationale, evidence, status, generation_id, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'suggested', ?, ?, ?)`,
        )
        .run(
          id,
          draft.title,
          draft.objective,
          draft.audience,
          draft.pillar,
          draft.hook,
          draft.mainMessage,
          draft.durationSec,
          JSON.stringify(draft.scenes),
          draft.cta,
          JSON.stringify(draft.productionRequirements),
          priorityScore,
          JSON.stringify(breakdown),
          draft.rationale,
          JSON.stringify(draft.evidence),
          generationId,
          now,
          now,
        );
      recentTitles.push(draft.title);
      const row = this.db.prepare('SELECT * FROM ideas WHERE id = ?').get(id) as Record<
        string,
        unknown
      >;
      created.push(toRecord(row));
    }

    return created;
  }

  updateStatus(id: string, status: IdeaStatus, rejectReason?: string): IdeaRecord {
    this.db
      .prepare('UPDATE ideas SET status = ?, reject_reason = ?, updated_at = ? WHERE id = ?')
      .run(status, rejectReason ?? null, Date.now(), id);
    const row = this.db.prepare('SELECT * FROM ideas WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!row) throw new Error(`Idea "${id}" not found`);
    return toRecord(row);
  }

  getRecentRejectedReasons(limit = 5): string[] {
    const rows = this.db
      .prepare(
        "SELECT reject_reason FROM ideas WHERE status = 'rejected' AND reject_reason IS NOT NULL ORDER BY updated_at DESC LIMIT ?",
      )
      .all(limit) as Array<{ reject_reason: string }>;
    return rows.map((r) => r.reject_reason);
  }
}
