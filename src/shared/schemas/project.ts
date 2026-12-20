import { z } from 'zod';

export const ProjectSettingsSchema = z.object({
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  fps: z.number().int().positive().default(30),
  sampleRate: z.number().int().positive().default(48000),
});

export const ProjectSchemaV1 = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  revision: z.number().int().nonnegative().default(0),
  settings: ProjectSettingsSchema,
  tracks: z.array(z.unknown()).default([]),
  assetsRef: z.array(z.string()).default([]),
  markers: z.array(z.unknown()).default([]),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
});

export type ProjectDocumentV1 = z.infer<typeof ProjectSchemaV1>;
export type ProjectStatus = 'draft' | 'in_review' | 'approved' | 'rendered' | 'published' | 'archived';

export const ProjectSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['draft', 'in_review', 'approved', 'rendered', 'published', 'archived']),
  schemaVersion: z.number().int(),
  durationMs: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  fps: z.number().int(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  deletedAt: z.number().int().nullable(),
});

export type ProjectSummary = z.infer<typeof ProjectSummarySchema>;
