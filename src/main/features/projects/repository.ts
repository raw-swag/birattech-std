import { createId } from '@shared/ids';
import type { ProjectStatus, ProjectSummary } from '@shared/schemas/project';
import type { Db } from '../../db/client';

interface ProjectRow {
  id: string;
  name: string;
  status: string;
  project_file_path: string;
  schema_version: number;
  duration_ms: number;
  width: number;
  height: number;
  fps: number;
  created_at: number;
  updated_at: number;
  deleted_at: number | null;
}

function toSummary(row: ProjectRow): ProjectSummary {
  return {
    id: row.id,
    name: row.name,
    status: row.status as ProjectStatus,
    schemaVersion: row.schema_version,
    durationMs: row.duration_ms,
    width: row.width,
    height: row.height,
    fps: row.fps,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

export class ProjectsRepository {
  constructor(private readonly db: Db) {}

  list(options?: {
    includeArchived?: boolean | undefined;
    includeTrashed?: boolean | undefined;
  }): ProjectSummary[] {
    const conditions: string[] = [];
    if (!options?.includeTrashed) {
      conditions.push('deleted_at IS NULL');
    }
    if (!options?.includeArchived) {
      conditions.push("status != 'archived'");
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM projects ${where} ORDER BY updated_at DESC`)
      .all() as unknown as ProjectRow[];
    return rows.map(toSummary);
  }

  getById(id: string): (ProjectSummary & { projectFilePath: string }) | null {
    const row = this.db
      .prepare('SELECT * FROM projects WHERE id = ?')
      .get(id) as unknown as ProjectRow | undefined;
    if (!row) return null;
    return { ...toSummary(row), projectFilePath: row.project_file_path };
  }

  insert(input: {
    id: string;
    name: string;
    projectFilePath: string;
    schemaVersion: number;
    width: number;
    height: number;
    fps: number;
    createdAt: number;
    updatedAt: number;
  }): ProjectSummary {
    this.db
      .prepare(
        `INSERT INTO projects (id, name, status, project_file_path, schema_version, duration_ms, width, height, fps, created_at, updated_at)
         VALUES (?, ?, 'draft', ?, ?, 0, ?, ?, ?, ?, ?)`,
      )
      .run(
        input.id,
        input.name,
        input.projectFilePath,
        input.schemaVersion,
        input.width,
        input.height,
        input.fps,
        input.createdAt,
        input.updatedAt,
      );
    const created = this.getById(input.id);
    if (!created) throw new Error('Failed to read back created project');
    return created;
  }

  updateName(id: string, name: string, updatedAt: number): ProjectSummary {
    this.db
      .prepare('UPDATE projects SET name = ?, updated_at = ? WHERE id = ?')
      .run(name, updatedAt, id);
    const updated = this.getById(id);
    if (!updated) throw new Error(`Project "${id}" not found`);
    return updated;
  }

  updateStatus(id: string, status: ProjectStatus, updatedAt: number): ProjectSummary {
    this.db
      .prepare('UPDATE projects SET status = ?, updated_at = ? WHERE id = ?')
      .run(status, updatedAt, id);
    const updated = this.getById(id);
    if (!updated) throw new Error(`Project "${id}" not found`);
    return updated;
  }

  softDelete(id: string, deletedAt: number): void {
    this.db
      .prepare('UPDATE projects SET deleted_at = ?, updated_at = ? WHERE id = ?')
      .run(deletedAt, deletedAt, id);
  }

  restore(id: string, updatedAt: number): ProjectSummary {
    this.db
      .prepare('UPDATE projects SET deleted_at = NULL, updated_at = ? WHERE id = ?')
      .run(updatedAt, id);
    const updated = this.getById(id);
    if (!updated) throw new Error(`Project "${id}" not found`);
    return updated;
  }

  recordSnapshot(projectId: string, kind: string, filePath: string): string {
    const id = createId();
    this.db
      .prepare(
        'INSERT INTO project_snapshots (id, project_id, kind, file_path, created_at) VALUES (?, ?, ?, ?, ?)',
      )
      .run(id, projectId, kind, filePath, Date.now());
    return id;
  }
}
