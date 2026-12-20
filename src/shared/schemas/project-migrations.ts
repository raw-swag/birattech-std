import { ProjectSchemaV1, type ProjectDocumentV1 } from './project';

export function migrateProject(raw: unknown): ProjectDocumentV1 {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Project file must be a JSON object.');
  }

  const record = raw as Record<string, unknown>;
  const version = record['schemaVersion'];

  if (version === 1) {
    return ProjectSchemaV1.parse(raw);
  }

  throw new Error(`Unsupported project schemaVersion: ${String(version)}`);
}
