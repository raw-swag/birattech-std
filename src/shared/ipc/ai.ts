import { z } from 'zod';
import { defineChannel } from './define';

export const AiProviderRecordSchema = z.object({
  id: z.string(),
  kind: z.enum(['llm', 'stt', 'tts', 'image']),
  adapter: z.string(),
  name: z.string(),
  config: z.record(z.string(), z.unknown()),
  enabled: z.boolean(),
  lastHealthAt: z.number().int().nullable(),
  lastHealthOk: z.boolean().nullable(),
});

export const AI_CHANNELS = {
  'ai:listProviders': defineChannel({
    name: 'ai:listProviders',
    request: z.object({}),
    response: z.object({
      providers: z.array(AiProviderRecordSchema),
    }),
  }),
  'ai:upsertProvider': defineChannel({
    name: 'ai:upsertProvider',
    request: z.object({
      id: z.string().optional(),
      kind: z.enum(['llm', 'stt', 'tts', 'image']),
      adapter: z.string().min(1),
      name: z.string().trim().min(1).max(80),
      config: z.record(z.string(), z.unknown()).default({}),
      enabled: z.boolean().default(true),
    }),
    response: AiProviderRecordSchema,
  }),
  'ai:deleteProvider': defineChannel({
    name: 'ai:deleteProvider',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'ai:checkHealth': defineChannel({
    name: 'ai:checkHealth',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({
      ok: z.boolean(),
      checkedAt: z.number().int(),
      message: z.string().optional(),
    }),
  }),
  'ai:listModels': defineChannel({
    name: 'ai:listModels',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({
      models: z.array(z.string()),
    }),
  }),
  'ai:testGeneration': defineChannel({
    name: 'ai:testGeneration',
    request: z.object({
      providerId: z.string().min(1),
      model: z.string().min(1),
    }),
    response: z.object({
      ok: z.boolean(),
      durationMs: z.number().int(),
      output: z.unknown().optional(),
      error: z.string().optional(),
    }),
  }),
} as const;
