import { createId } from '@shared/ids';
import type { JobRecord } from '@shared/schemas/media-metadata';
import type { Db } from '../../db/client';
import type { JobStatus } from './types';

function toRecord(row: Record<string, unknown>): JobRecord {
  return {
    id: String(row['id']),
    type: String(row['type']),
    status: String(row['status']) as JobStatus,
    progress: Number(row['progress'] ?? 0),
    attempts: Number(row['attempts'] ?? 0),
    createdAt: Number(row['created_at']),
    startedAt: row['started_at'] === null || row['started_at'] === undefined ? null : Number(row['started_at']),
    finishedAt: row['finished_at'] === null || row['finished_at'] === undefined ? null : Number(row['finished_at']),
    interrupted: Boolean(row['interrupted']),
  };
}

export class JobQueue {
  constructor(private readonly db: Db) {}

  enqueue(type: string, payload: unknown): string {
    const id = createId();
    this.db
      .prepare(
        `INSERT INTO jobs (id, type, status, payload, progress, attempts, created_at, interrupted)
         VALUES (?, ?, 'queued', ?, 0, 0, ?, 0)`,
      )
      .run(id, type, JSON.stringify(payload ?? {}), Date.now());
    return id;
  }

  markRunning(id: string): void {
    this.db
      .prepare(
        "UPDATE jobs SET status = 'running', started_at = ?, attempts = attempts + 1 WHERE id = ?",
      )
      .run(Date.now(), id);
  }

  updateProgress(id: string, progress: number): void {
    const clamped = Math.max(0, Math.min(1, progress));
    this.db.prepare('UPDATE jobs SET progress = ? WHERE id = ?').run(clamped, id);
  }

  markCompleted(id: string, result?: unknown): void {
    this.db
      .prepare(
        "UPDATE jobs SET status = 'completed', progress = 1, result = ?, finished_at = ? WHERE id = ?",
      )
      .run(result !== undefined ? JSON.stringify(result) : null, Date.now(), id);
  }

  markFailed(id: string, error: unknown): void {
    const msg = error instanceof Error ? error.message : String(error);
    this.db
      .prepare("UPDATE jobs SET status = 'failed', error = ?, finished_at = ? WHERE id = ?")
      .run(JSON.stringify({ message: msg }), Date.now(), id);
  }

  markCancelled(id: string): void {
    this.db
      .prepare("UPDATE jobs SET status = 'cancelled', finished_at = ? WHERE id = ?")
      .run(Date.now(), id);
  }

  markInterruptedOnStartup(): number {
    const res = this.db
      .prepare(
        "UPDATE jobs SET status = 'interrupted', interrupted = 1, finished_at = ? WHERE status = 'running'",
      )
      .run(Date.now());
    return Number(res.changes);
  }

  get(id: string): JobRecord | null {
    const row = this.db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    return row ? toRecord(row) : null;
  }

  list(limit = 50): JobRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM jobs ORDER BY created_at DESC LIMIT ?')
      .all(limit) as Array<Record<string, unknown>>;
    return rows.map(toRecord);
  }
}
