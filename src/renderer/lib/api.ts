import { AppError } from '@shared/errors';
import type {
  ChannelName,
  ChannelRequest,
  ChannelResponse,
  EventName,
  EventPayload,
} from '@shared/ipc/channels';
import type { Result } from '@shared/result';

interface WindowApi {
  invoke<K extends ChannelName>(
    channel: K,
    payload: ChannelRequest<K>,
  ): Promise<Result<ChannelResponse<K>>>;
  on<K extends EventName>(
    event: K,
    listener: (payload: EventPayload<K>) => void,
  ): () => void;
}

function getBridge(): WindowApi {
  const win = window as unknown as { api?: WindowApi };
  if (!win.api) {
    throw new AppError('INTERNAL_ERROR', 'IPC bridge is not available.', 'renderer');
  }
  return win.api;
}

export const api = {
  async invoke<K extends ChannelName>(
    channel: K,
    payload: ChannelRequest<K>,
  ): Promise<ChannelResponse<K>> {
    const result = await getBridge().invoke(channel, payload);
    if (!result.ok) {
      throw new AppError(
        result.error.code,
        result.error.message,
        result.error.correlationId,
        result.error.details,
      );
    }
    return result.value;
  },

  on<K extends EventName>(
    event: K,
    listener: (payload: EventPayload<K>) => void,
  ): () => void {
    return getBridge().on(event, listener);
  },
};
