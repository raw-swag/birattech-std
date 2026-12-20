import { z } from 'zod';

export const MediaMetadataSchema = z.object({
  width: z.number().int().positive().nullable().default(null),
  height: z.number().int().positive().nullable().default(null),
  durationMs: z.number().int().nonnegative().nullable().default(null),
  fps: z.number().positive().nullable().default(null),
  codec: z.string().nullable().default(null),
  hasAudio: z.boolean().nullable().default(null),
});

export type MediaMetadata = z.infer<typeof MediaMetadataSchema>;

export const AssetKindSchema = z.enum([
  'image',
  'video',
  'audio',
  'font',
  'logo',
  'voiceover',
  'generated',
  'render',
  'other',
]);

export const AssetSummarySchema = z.object({
  id: z.string(),
  kind: AssetKindSchema,
  displayName: z.string(),
  storedPath: z.string(),
  storageMode: z.enum(['copied', 'referenced']),
  mime: z.string(),
  sizeBytes: z.number().int(),
  sha256: z.string(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  durationMs: z.number().int().nullable(),
  fps: z.number().nullable(),
  codec: z.string().nullable(),
  hasAudio: z.boolean().nullable(),
  createdAt: z.number().int(),
  deletedAt: z.number().int().nullable(),
});

export type AssetSummary = z.infer<typeof AssetSummarySchema>;

export const JobStatusSchema = z.enum([
  'queued',
  'running',
  'completed',
  'failed',
  'cancelled',
  'interrupted',
]);

export const JobRecordSchema = z.object({
  id: z.string(),
  type: z.string(),
  status: JobStatusSchema,
  progress: z.number(),
  attempts: z.number().int(),
  createdAt: z.number().int(),
  startedAt: z.number().int().nullable(),
  finishedAt: z.number().int().nullable(),
  interrupted: z.boolean(),
});

export type JobRecord = z.infer<typeof JobRecordSchema>;
