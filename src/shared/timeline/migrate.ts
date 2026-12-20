import type { ProjectDocumentV1 } from '../schemas/project';
import { TimelineProjectSchema, type TimelineProject } from './model';

export function migrateV1ToV2(v1: ProjectDocumentV1): TimelineProject {
  return TimelineProjectSchema.parse({
    schemaVersion: 2,
    id: v1.id,
    name: v1.name,
    settings: v1.settings,
    tracks: [],
    assetsRef: v1.assetsRef,
  });
}

export function serializeTimeline(project: TimelineProject): string {
  return JSON.stringify(project, null, 2);
}

export function deserializeTimeline(json: string): TimelineProject {
  return TimelineProjectSchema.parse(JSON.parse(json));
}
