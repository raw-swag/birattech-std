import { z } from 'zod';
import { defineChannel, defineEvent } from './define';
import { AI_CHANNELS } from './ai';
import { ASSET_CHANNELS, ASSET_EVENTS } from './assets';
import { BRAND_CHANNELS } from './brand';
import { LOG_CHANNELS } from './logs';
import { PROJECT_CHANNELS } from './projects';
import { SCRIPT_CHANNELS } from './scripts';
import { SETTINGS_CHANNELS, SETTINGS_EVENTS } from './settings';
import { STRATEGY_CHANNELS } from './strategy';

export const IPC_CHANNELS = {
  ...LOG_CHANNELS,
  ...PROJECT_CHANNELS,
  ...SETTINGS_CHANNELS,
  ...BRAND_CHANNELS,
  ...ASSET_CHANNELS,
  ...AI_CHANNELS,
  ...STRATEGY_CHANNELS,
  ...SCRIPT_CHANNELS,
  'app:ping': defineChannel({
    name: 'app:ping',
    request: z.object({
      message: z.string().min(1).max(256).optional(),
    }),
    response: z.object({
      pong: z.literal(true),
      echo: z.string().optional(),
      timestamp: z.number(),
    }),
  }),
  'app:getInfo': defineChannel({
    name: 'app:getInfo',
    request: z.object({}),
    response: z.object({
      name: z.string(),
      version: z.string(),
      platform: z.string(),
      isPackaged: z.boolean(),
    }),
  }),
} as const;

export type ChannelMap = typeof IPC_CHANNELS;
export type ChannelName = keyof ChannelMap;

export type ChannelRequest<K extends ChannelName> = z.infer<ChannelMap[K]['request']>;
export type ChannelResponse<K extends ChannelName> = z.infer<ChannelMap[K]['response']>;

export const IPC_CHANNEL_NAMES = Object.keys(IPC_CHANNELS) as ChannelName[];

export const IPC_EVENTS = {
  ...SETTINGS_EVENTS,
  ...ASSET_EVENTS,
  'app:status': defineEvent({
    name: 'app:status',
    payload: z.object({
      status: z.enum(['ready', 'shutting-down']),
    }),
  }),
} as const;

export type EventMap = typeof IPC_EVENTS;
export type EventName = keyof EventMap;
export type EventPayload<K extends EventName> = z.infer<EventMap[K]['payload']>;
export const IPC_EVENT_NAMES = Object.keys(IPC_EVENTS) as EventName[];
