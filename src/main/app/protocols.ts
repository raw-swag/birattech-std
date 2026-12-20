import { protocol } from 'electron';
import type { Db } from '../db/client';
import { resolveMediaResponse } from './media-response';

export const MEDIA_SCHEME = 'rrs-media';

export function registerMediaProtocol(db?: Db): void {
  protocol.handle(MEDIA_SCHEME, (request) => {
    if (!db) {
      return new Response('Forbidden: database not initialized', { status: 403 });
    }
    return resolveMediaResponse(db, request.url, request.headers.get('range'));
  });
}
