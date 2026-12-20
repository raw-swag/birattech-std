import { AppError } from '@shared/errors';
import { createId } from '@shared/ids';
import type { ProjectDocumentV1, ProjectSummary } from '@shared/schemas/project';
import type { Db } from '../../db/client';
import {
  atomicWriteJson,
  createSnapshotFile,
  getProjectFilePath,
  readProjectFile,
} from './files';
import { recoverProjectFromSnapshot, scanForRecovery } from './recovery';
import { ProjectsRepository } from './repository';

export class ProjectsService {
  private readonly repo: ProjectsRepository;

  constructor(
    private readonly db: Db,
    private readonly workspaceDir: string,
  ) {
    this.repo = new ProjectsRepository(db);
  }

  list(options?: {
    includeArchived?: boolean | undefined;
    includeTrashed?: boolean | undefined;
  }): ProjectSummary[] {
    return this.repo.list(options);
  }

  create(name: string): ProjectSummary {
    const id = createId();
    const now = Date.now();
    const filePath = getProjectFilePath(this.workspaceDir, id);

    const doc: ProjectDocumentV1 = {
      schemaVersion: 1,
      id,
      name: name.trim(),
      revision: 0,
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [],
      assetsRef: [],
      markers: [],
      createdAt: now,
      updatedAt: now,
    };

    atomicWriteJson(filePath, doc);
    const snapPath = createSnapshotFile(this.workspaceDir, id, 'autosave', doc);

    const summary = this.repo.insert({
      id,
      name: doc.name,
      projectFilePath: filePath,
      schemaVersion: 1,
      width: 1080,
      height: 1920,
      fps: 30,
      createdAt: now,
      updatedAt: now,
    });
    this.repo.recordSnapshot(id, 'autosave', snapPath);
    return summary;
  }

  open(id: string): { project: ProjectSummary; document: ProjectDocumentV1 } {
    const full = this.repo.getById(id);
    if (!full) {
      throw new AppError('NOT_FOUND', `Project "${id}" not found`, id);
    }
    const document = readProjectFile(full.projectFilePath);
    return { project: full, document };
  }

  saveDocument(id: string, doc: ProjectDocumentV1, expectedRevision: number): ProjectDocumentV1 {
    const full = this.repo.getById(id);
    if (!full) {
      throw new AppError('NOT_FOUND', `Project "${id}" not found`, id);
    }
    const current = readProjectFile(full.projectFilePath);
    if (current.revision !== expectedRevision) {
      throw new AppError(
        'CONFLICT',
        `Stale write detected: expected revision ${expectedRevision}, found ${current.revision}`,
        id,
      );
    }

    const nextDoc: ProjectDocumentV1 = {
      ...doc,
      revision: current.revision + 1,
      updatedAt: Date.now(),
    };
    atomicWriteJson(full.projectFilePath, nextDoc);
    const snapPath = createSnapshotFile(this.workspaceDir, id, 'autosave', nextDoc);
    this.repo.recordSnapshot(id, 'autosave', snapPath);
    return nextDoc;
  }

  rename(id: string, name: string): ProjectSummary {
    const { document } = this.open(id);
    const now = Date.now();
    const updatedDoc: ProjectDocumentV1 = {
      ...document,
      name: name.trim(),
      revision: document.revision + 1,
      updatedAt: now,
    };
    const full = this.repo.getById(id)!;
    atomicWriteJson(full.projectFilePath, updatedDoc);
    return this.repo.updateName(id, updatedDoc.name, now);
  }

  duplicate(id: string): ProjectSummary {
    const { document } = this.open(id);
    const created = this.create(`${document.name} (Copy)`);
    const full = this.repo.getById(created.id)!;
    const copiedDoc: ProjectDocumentV1 = {
      ...document,
      id: created.id,
      name: created.name,
      revision: 0,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    };
    atomicWriteJson(full.projectFilePath, copiedDoc);
    return created;
  }

  archive(id: string): ProjectSummary {
    return this.repo.updateStatus(id, 'archived', Date.now());
  }

  trash(id: string): void {
    this.repo.softDelete(id, Date.now());
  }

  restore(id: string): ProjectSummary {
    return this.repo.restore(id, Date.now());
  }

  recoveryScan() {
    return scanForRecovery(this.db, this.repo, this.workspaceDir);
  }

  recover(projectId: string): { recovered: boolean; project: ProjectSummary } {
    const res = recoverProjectFromSnapshot(this.repo, this.workspaceDir, projectId);
    const project = this.repo.getById(projectId);
    if (!project) {
      throw new AppError('NOT_FOUND', `Project "${projectId}" not found`, projectId);
    }
    return { recovered: res.recovered, project };
  }
}
