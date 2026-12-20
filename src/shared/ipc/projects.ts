import { z } from 'zod';
import { ProjectSchemaV1, ProjectSummarySchema } from '../schemas/project';
import { defineChannel } from './define';

export const RecoveryItemSchema = z.object({
  projectId: z.string(),
  name: z.string(),
  reason: z.enum(['corrupt_main_file', 'dirty_exit']),
  recoverable: z.boolean(),
  snapshotPath: z.string().nullable(),
  error: z.string().optional(),
});

export const PROJECT_CHANNELS = {
  'projects:list': defineChannel({
    name: 'projects:list',
    request: z.object({
      includeArchived: z.boolean().optional(),
      includeTrashed: z.boolean().optional(),
    }),
    response: z.object({
      projects: z.array(ProjectSummarySchema),
    }),
  }),
  'projects:create': defineChannel({
    name: 'projects:create',
    request: z.object({
      name: z.string().min(1).max(120),
    }),
    response: z.object({
      project: ProjectSummarySchema,
    }),
  }),
  'projects:rename': defineChannel({
    name: 'projects:rename',
    request: z.object({
      id: z.string().min(1),
      name: z.string().min(1).max(120),
    }),
    response: z.object({
      project: ProjectSummarySchema,
    }),
  }),
  'projects:duplicate': defineChannel({
    name: 'projects:duplicate',
    request: z.object({
      id: z.string().min(1),
    }),
    response: z.object({
      project: ProjectSummarySchema,
    }),
  }),
  'projects:archive': defineChannel({
    name: 'projects:archive',
    request: z.object({
      id: z.string().min(1),
    }),
    response: z.object({
      project: ProjectSummarySchema,
    }),
  }),
  'projects:trash': defineChannel({
    name: 'projects:trash',
    request: z.object({
      id: z.string().min(1),
    }),
    response: z.object({
      trashed: z.literal(true),
    }),
  }),
  'projects:restore': defineChannel({
    name: 'projects:restore',
    request: z.object({
      id: z.string().min(1),
    }),
    response: z.object({
      project: ProjectSummarySchema,
    }),
  }),
  'projects:open': defineChannel({
    name: 'projects:open',
    request: z.object({
      id: z.string().min(1),
    }),
    response: z.object({
      project: ProjectSummarySchema,
      document: ProjectSchemaV1,
    }),
  }),
  'projects:recoveryScan': defineChannel({
    name: 'projects:recoveryScan',
    request: z.object({}),
    response: z.object({
      dirtyExit: z.boolean(),
      items: z.array(RecoveryItemSchema),
    }),
  }),
  'projects:recover': defineChannel({
    name: 'projects:recover',
    request: z.object({
      projectId: z.string().min(1),
    }),
    response: z.object({
      recovered: z.boolean(),
      project: ProjectSummarySchema,
    }),
  }),
} as const;
