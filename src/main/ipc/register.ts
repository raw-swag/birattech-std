import { ipcMain, type BrowserWindow } from 'electron';
import type { z } from 'zod';
import {
  IPC_CHANNELS,
  IPC_CHANNEL_NAMES,
  IPC_EVENTS,
  type ChannelName,
  type ChannelRequest,
  type ChannelResponse,
  type EventName,
  type EventPayload,
} from '@shared/ipc/channels';
import type { ChannelDef } from '@shared/ipc/define';
import { executeValidatedHandler } from './validate';

export type IpcHandlerMap = {
  [K in ChannelName]: (input: ChannelRequest<K>) => Promise<ChannelResponse<K>> | ChannelResponse<K>;
};

export function registerIpcHandlers(handlers: IpcHandlerMap, devServerUrl?: string): void {
  for (const name of IPC_CHANNEL_NAMES) {
    const handler = handlers[name];
    if (typeof handler !== 'function') {
      throw new Error(`Missing IPC handler for channel "${name}"`);
    }

    const channel = IPC_CHANNELS[name] as unknown as ChannelDef<
      ChannelName,
      z.ZodTypeAny,
      z.ZodTypeAny
    >;

    ipcMain.handle(name, async (event, rawPayload: unknown) => {
      const senderUrl = event.senderFrame?.url ?? '';
      return executeValidatedHandler(
        channel,
        handler as (input: unknown) => Promise<unknown> | unknown,
        rawPayload,
        senderUrl,
        devServerUrl,
      );
    });
  }
}

export function emitToRenderer<K extends EventName>(
  window: BrowserWindow | null,
  eventName: K,
  payload: EventPayload<K>,
): void {
  if (!window || window.isDestroyed()) return;
  const parsed = IPC_EVENTS[eventName].payload.safeParse(payload);
  if (!parsed.success) {
    console.error(`[IPC] Invalid event payload for "${eventName}"`, parsed.error);
    return;
  }
  window.webContents.send(eventName, parsed.data);
}
