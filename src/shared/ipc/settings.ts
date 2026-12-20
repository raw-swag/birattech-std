import { z } from 'zod';
import { AppSettingsMapSchema } from '../schemas/settings';
import { defineChannel, defineEvent } from './define';

export const ToolDetectResultSchema = z.object({
  tool: z.enum(['ffmpeg', 'ffprobe']),
  found: z.boolean(),
  path: z.string(),
  version: z.string().nullable(),
  meetsMinimum: z.boolean(),
  error: z.string().optional(),
});

export type ToolDetectResult = z.infer<typeof ToolDetectResultSchema>;

export const SETTINGS_CHANNELS = {
  'settings:getAll': defineChannel({
    name: 'settings:getAll',
    request: z.object({}),
    response: AppSettingsMapSchema,
  }),
  'settings:set': defineChannel({
    name: 'settings:set',
    request: z.object({
      key: z.enum([
        'general.timezone',
        'general.workspacePath',
        'tools.ffmpegPath',
        'tools.ffprobePath',
        'ui.railCollapsed',
        'shortcuts.overrides',
        'onboarding.completed',
        'onboarding.step',
      ]),
      value: z.unknown(),
    }),
    response: z.object({
      saved: z.literal(true),
    }),
  }),
  'tools:detect': defineChannel({
    name: 'tools:detect',
    request: z.object({
      tool: z.enum(['ffmpeg', 'ffprobe']),
      customPath: z.string().optional(),
    }),
    response: ToolDetectResultSchema,
  }),
  'dashboard:summary': defineChannel({
    name: 'dashboard:summary',
    request: z.object({}),
    response: z.object({
      projectCount: z.number().int(),
      draftCount: z.number().int(),
      recentActivity: z.array(
        z.object({
          id: z.string(),
          at: z.number(),
          type: z.string(),
          summary: z.string(),
        }),
      ),
    }),
  }),
} as const;

export const SETTINGS_EVENTS = {
  'settings:changed': defineEvent({
    name: 'settings:changed',
    payload: z.object({
      key: z.string(),
      value: z.unknown(),
    }),
  }),
} as const;
