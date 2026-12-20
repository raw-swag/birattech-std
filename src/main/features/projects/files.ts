import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeSync,
} from 'fs';
import { join } from 'path';
import { migrateProject } from '@shared/schemas/project-migrations';
import type { ProjectDocumentV1 } from '@shared/schemas/project';

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function sanitizeProjectName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*]/g, '_')
    .slice(0, 100);
  if (!cleaned || WINDOWS_RESERVED.test(cleaned)) {
    return `project_${Date.now()}`;
  }
  return cleaned;
}

export function getProjectDir(workspaceDir: string, projectId: string): string {
  return join(workspaceDir, 'projects', projectId);
}

export function getProjectFilePath(workspaceDir: string, projectId: string): string {
  return join(getProjectDir(workspaceDir, projectId), 'project.json');
}

export function atomicWriteJson(filePath: string, data: unknown): void {
  const dir = join(filePath, '..');
  mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  const payload = JSON.stringify(data, null, 2);

  const fd = openSync(tmpPath, 'w');
  try {
    writeSync(fd, payload, 0, 'utf8');
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }

  renameSync(tmpPath, filePath);
}

export function readProjectFile(filePath: string): ProjectDocumentV1 {
  const raw = readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw) as unknown;
  return migrateProject(parsed);
}

export function createSnapshotFile(
  workspaceDir: string,
  projectId: string,
  kind: 'autosave' | 'manual' | 'pre-migration' | 'backup',
  doc: ProjectDocumentV1,
  maxAutosaves = 5,
): string {
  const subDir = kind === 'autosave' ? 'autosave' : 'backups';
  const dir = join(getProjectDir(workspaceDir, projectId), subDir);
  mkdirSync(dir, { recursive: true });

  const filePath = join(dir, `${kind}-${Date.now()}.json`);
  atomicWriteJson(filePath, doc);

  if (kind === 'autosave') {
    const files = readdirSync(dir)
      .filter((f) => f.startsWith('autosave-') && f.endsWith('.json'))
      .sort();
    while (files.length > maxAutosaves) {
      const oldest = files.shift();
      if (oldest) {
        try {
          unlinkSync(join(dir, oldest));
        } catch {
          // Ignore cleanup failure
        }
      }
    }
  }

  return filePath;
}

export function findLatestValidSnapshot(
  workspaceDir: string,
  projectId: string,
): { path: string; doc: ProjectDocumentV1 } | null {
  const projectDir = getProjectDir(workspaceDir, projectId);
  const candidates: string[] = [];

  for (const sub of ['autosave', 'backups']) {
    const dir = join(projectDir, sub);
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => join(dir, f));
    candidates.push(...files);
  }

  candidates.sort().reverse();
  for (const candidate of candidates) {
    try {
      const doc = readProjectFile(candidate);
      return { path: candidate, doc };
    } catch {
      // Try older snapshot
    }
  }
  return null;
}
