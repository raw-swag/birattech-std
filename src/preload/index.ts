import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import {
  IPC_CHANNEL_NAMES,
  IPC_EVENT_NAMES,
  type ChannelName,
  type ChannelRequest,
  type ChannelResponse,
  type EventName,
  type EventPayload,
} from '@shared/ipc/channels';
import type { Result } from '@shared/result';

const ALLOWED_CHANNELS = new Set<string>(IPC_CHANNEL_NAMES);
const ALLOWED_EVENTS = new Set<string>(IPC_EVENT_NAMES);

export interface PreloadApi {
  invoke<K extends ChannelName>(
    channel: K,
    payload: ChannelRequest<K>,
  ): Promise<Result<ChannelResponse<K>>>;
  on<K extends EventName>(
    event: K,
    listener: (payload: EventPayload<K>) => void,
  ): () => void;
}

const apiImpl: PreloadApi = {
  invoke(channel, payload) {
    if (!ALLOWED_CHANNELS.has(channel)) {
      return Promise.resolve({
        ok: false,
        error: {
          code: 'FORBIDDEN',
          message: `Unknown IPC channel "${String(channel)}"`,
          correlationId: 'preload',
        },
      });
    }
    return ipcRenderer.invoke(channel, payload);
  },
  on(event, listener) {
    if (!ALLOWED_EVENTS.has(event)) {
      return () => {};
    }
    const wrapped = (_ipcEvent: IpcRendererEvent, payload: unknown) => {
      listener(payload as EventPayload<typeof event>);
    };
    ipcRenderer.on(event, wrapped);
    return () => {
      ipcRenderer.removeListener(event, wrapped);
    };
  },
};

const api: PreloadApi = Object.freeze(apiImpl);

contextBridge.exposeInMainWorld('api', api);
