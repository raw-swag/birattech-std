import { z } from 'zod';
import { ScriptContentSchema, ScriptSceneSchema } from '../schemas/script';
import { defineChannel } from './define';

export const ScriptRecordSchema = z.object({
  id: z.string(),
  ideaId: z.string().nullable(),
  title: z.string(),
  status: z.string(),
  currentVersionId: z.string().nullable(),
  createdAt: z.number().int(),
});

export const ScriptVersionRecordSchema = z.object({
  id: z.string(),
  scriptId: z.string(),
  versionNo: z.number().int(),
  hooks: z.array(z.string()),
  scenes: z.array(ScriptSceneSchema),
  voiceover: z.string(),
  cta: z.string(),
  caption: z.string(),
  hashtags: z.array(z.string()),
  generationId: z.string().nullable(),
  locked: z.boolean(),
  createdAt: z.number().int(),
});

export const SCRIPT_CHANNELS = {
  'scripts:list': defineChannel({
    name: 'scripts:list',
    request: z.object({}),
    response: z.object({ scripts: z.array(ScriptRecordSchema) }),
  }),
  'scripts:get': defineChannel({
    name: 'scripts:get',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({
      script: ScriptRecordSchema,
      versions: z.array(ScriptVersionRecordSchema),
    }),
  }),
  'scripts:create': defineChannel({
    name: 'scripts:create',
    request: z.object({
      title: z.string().trim().min(1).max(120),
      content: ScriptContentSchema,
      ideaId: z.string().optional(),
    }),
    response: z.object({
      script: ScriptRecordSchema,
      versions: z.array(ScriptVersionRecordSchema),
    }),
  }),
  'scripts:saveVersion': defineChannel({
    name: 'scripts:saveVersion',
    request: z.object({
      scriptId: z.string().min(1),
      content: ScriptContentSchema,
    }),
    response: ScriptVersionRecordSchema,
  }),
  'scripts:lockVersion': defineChannel({
    name: 'scripts:lockVersion',
    request: z.object({ versionId: z.string().min(1) }),
    response: ScriptVersionRecordSchema,
  }),
} as const;
