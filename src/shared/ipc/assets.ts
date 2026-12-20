import { z } from 'zod';
import { AssetSummarySchema, JobRecordSchema } from '../schemas/media-metadata';
import { defineChannel, defineEvent } from './define';

export const FolderSchema = z.object({
  id: z.string(),
  parentId: z.string().nullable(),
  name: z.string(),
});

export const ASSET_CHANNELS = {
  'assets:pickDialog': defineChannel({
    name: 'assets:pickDialog',
    request: z.object({}),
    response: z.object({
      paths: z.array(z.string()),
    }),
  }),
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
  'assets:restore': defineChannel({
    name: 'assets:restore',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ restored: z.literal(true) }),
  }),
  'assets:purge': defineChannel({
    name: 'assets:purge',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ purged: z.boolean() }),
  }),
  'assets:move': defineChannel({
    name: 'assets:move',
    request: z.object({
      assetIds: z.array(z.string().min(1)).min(1),
      folderId: z.string().nullable(),
    }),
    response: z.object({ moved: z.number().int() }),
  }),
  'assets:relink': defineChannel({
    name: 'assets:relink',
    request: z.object({
      id: z.string().min(1),
      newPath: z.string().min(1),
    }),
    response: z.object({
      relinked: z.literal(true),
      hashMatch: z.boolean(),
    }),
  }),
  'folders:list': defineChannel({
    name: 'folders:list',
    request: z.object({}),
    response: z.object({ folders: z.array(FolderSchema) }),
  }),
  'folders:create': defineChannel({
    name: 'folders:create',
    request: z.object({
      name: z.string().trim().min(1).max(80),
      parentId: z.string().nullable().default(null),
    }),
    response: FolderSchema,
  }),
  'folders:rename': defineChannel({
    name: 'folders:rename',
    request: z.object({
      id: z.string().min(1),
      name: z.string().trim().min(1).max(80),
    }),
    response: FolderSchema,
  }),
  'folders:delete': defineChannel({
    name: 'folders:delete',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'assets:search': defineChannel({
    name: 'assets:search',
    request: z.object({
      q: z.string().optional(),
      kind: z.string().optional(),
      tag: z.string().optional(),
      orientation: z.enum(['portrait', 'landscape', 'square']).optional(),
      limit: z.number().int().min(1).max(200).optional(),
      offset: z.number().int().min(0).optional(),
    }),
    response: z.object({
      assets: z.array(AssetSummarySchema),
      total: z.number().int(),
    }),
  }),
  'assets:addTag': defineChannel({
    name: 'assets:addTag',
    request: z.object({
      assetId: z.string().min(1),
      tagName: z.string().trim().min(1).max(40),
    }),
    response: z.object({ id: z.string(), name: z.string() }),
  }),
  'assets:removeTag': defineChannel({
    name: 'assets:removeTag',
    request: z.object({
      assetId: z.string().min(1),
      tagId: z.string().min(1),
    }),
    response: z.object({ removed: z.literal(true) }),
  }),
  'assets:listTags': defineChannel({
    name: 'assets:listTags',
    request: z.object({
      assetId: z.string().optional(),
    }),
    response: z.object({
      tags: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  }),
  'assets:duplicates': defineChannel({
    name: 'assets:duplicates',
    request: z.object({}),
    response: z.object({
      groups: z.array(
        z.object({
          sha256: z.string(),
          assets: z.array(AssetSummarySchema),
        }),
      ),
    }),
  }),
  'assets:mergeDuplicates': defineChannel({
    name: 'assets:mergeDuplicates',
    request: z.object({
      keepId: z.string().min(1),
      removeIds: z.array(z.string().min(1)).min(1),
    }),
    response: z.object({ merged: z.number().int() }),
  }),
  'assets:usages': defineChannel({
    name: 'assets:usages',
    request: z.object({ assetId: z.string().min(1) }),
    response: z.object({
      usages: z.array(
        z.object({
          projectId: z.string(),
          clipCount: z.number().int(),
          lastSeenAt: z.number().int(),
        }),
      ),
    }),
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
