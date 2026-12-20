import { describe, expect, it } from 'vitest';
import { IPC_CHANNELS, IPC_EVENTS } from '@shared/ipc/channels';
import { executeValidatedHandler } from '@main/ipc/validate';

describe('IPC roundtrip contracts', () => {
  it('validates app:ping roundtrip', async () => {
    const res = await executeValidatedHandler(
      IPC_CHANNELS['app:ping'],
      (input) => ({
        pong: true as const,
        ...(input.message !== undefined ? { echo: input.message } : {}),
        timestamp: 1234567890,
      }),
      { message: 'biratech' },
      'file:///index.html',
    );

    expect(res).toEqual({
      ok: true,
      value: {
        pong: true,
        echo: 'biratech',
        timestamp: 1234567890,
      },
    });
  });

  it('validates app:getInfo roundtrip', async () => {
    const res = await executeValidatedHandler(
      IPC_CHANNELS['app:getInfo'],
      () => ({
        name: 'biratech-reel-studio',
        version: '0.1.0',
        platform: 'win32',
        isPackaged: false,
      }),
      {},
      'file:///index.html',
    );

    expect(res).toEqual({
      ok: true,
      value: {
        name: 'biratech-reel-studio',
        version: '0.1.0',
        platform: 'win32',
        isPackaged: false,
      },
    });
  });

  it('validates app:status event payload', () => {
    expect(IPC_EVENTS['app:status'].payload.safeParse({ status: 'ready' }).success).toBe(true);
    expect(IPC_EVENTS['app:status'].payload.safeParse({ status: 'invalid' }).success).toBe(false);
  });
});
