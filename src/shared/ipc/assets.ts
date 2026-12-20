import { z } from 'zod';
import { AssetSummarySchema, JobRecordSchema } from '../schemas/media-metadata';
import { defineChannel, defineEvent } from './define';

export const ASSET_CHANNELS = {
  'assets:import': defineChannel({
    name: 'assets:import',
    request: z.object({
      paths: z.array(z.string().min(1)).min(1),
      storageMode: z.enum(['copied', 'referenced']).default('copied'),
    }),
    response: z.object({
      imported: z.array(
        z.object({
          asset: AssetSummarySchema,
          duplicate: z.boolean(),
        }),
      ),
    }),
  }),
  'assets:get': defineChannel({
    name: 'assets:get',
    request: z.object({ id: z.string().min(1) }),
    response: AssetSummarySchema,
  }),
  'assets:list': defineChannel({
    name: 'assets:list',
    request: z.object({
      includeTrashed: z.boolean().optional(),
    }),
    response: z.object({
      assets: z.array(AssetSummarySchema),
    }),
  }),
  'assets:trash': defineChannel({
    name: 'assets:trash',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ trashed: z.literal(true) }),
  }),
  'jobs:list': defineChannel({
    name: 'jobs:list',
    request: z.object({}),
    response: z.object({
      jobs: z.array(JobRecordSchema),
    }),
  }),
  'jobs:cancel': defineChannel({
    name: 'jobs:cancel',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ cancelled: z.boolean() }),
  }),
} as const;

export const ASSET_EVENTS = {
  'jobs:progress': defineEvent({
    name: 'jobs:progress',
    payload: z.object({
      id: z.string(),
      type: z.string(),
      status: z.string(),
      progress: z.number(),
    }),
  }),
} as const;
