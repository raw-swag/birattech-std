import { protocol } from 'electron';

export const MEDIA_SCHEME = 'rrs-media';

/**
 * Registers the custom media protocol.
 * In Phase 1.1 this is strictly deny-all until Phase 2.2 registers allowed workspace roots.
 */
export function registerMediaProtocol(): void {
  protocol.handle(MEDIA_SCHEME, () => {
    return new Response('Forbidden: media roots not registered', {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  });
}
