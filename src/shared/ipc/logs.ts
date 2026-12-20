import { z } from 'zod';
import { defineChannel } from './define';

export const LOG_LEVEL_VALUES = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'] as const;

export const LOG_CHANNELS = {
  'logs:tail': defineChannel({
    name: 'logs:tail',
    request: z.object({
      limit: z.number().int().min(1).max(1000).default(200),
    }),
    response: z.object({
      logsDir: z.string(),
      usingFallback: z.boolean(),
      lines: z.array(z.string()),
    }),
  }),
  'logs:openFolder': defineChannel({
    name: 'logs:openFolder',
    request: z.object({}),
    response: z.object({
      opened: z.boolean(),
      error: z.string().optional(),
    }),
  }),
  'logs:write': defineChannel({
    name: 'logs:write',
    request: z.object({
      level: z.enum(LOG_LEVEL_VALUES),
      scope: z.string().min(1).max(64),
      message: z.string().min(1).max(2000),
      data: z.unknown().optional(),
    }),
    response: z.object({
      written: z.literal(true),
    }),
  }),
} as const;
