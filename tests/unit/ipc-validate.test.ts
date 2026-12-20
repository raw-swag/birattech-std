import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppError } from '@shared/errors';
import { defineChannel } from '@shared/ipc/define';
import { executeValidatedHandler, isAllowedSenderUrl } from '@main/ipc/validate';

const testChannel = defineChannel({
  name: 'test:echo',
  request: z.object({ text: z.string().min(1) }),
  response: z.object({ echoed: z.string() }),
});

describe('isAllowedSenderUrl', () => {
  it('allows file:// URLs and matching devServerUrl origin', () => {
    expect(isAllowedSenderUrl('file:///C:/app/index.html')).toBe(true);
    expect(isAllowedSenderUrl('http://localhost:5173/index.html', 'http://localhost:5173')).toBe(
      true,
    );
    expect(isAllowedSenderUrl('https://evil.example.com', 'http://localhost:5173')).toBe(false);
    expect(isAllowedSenderUrl('')).toBe(false);
  });
});

describe('executeValidatedHandler', () => {
  it('returns ok result for valid request and response', async () => {
    const res = await executeValidatedHandler(
      testChannel,
      (input) => ({ echoed: input.text }),
      { text: 'hello' },
      'file:///index.html',
    );
    expect(res).toEqual({ ok: true, value: { echoed: 'hello' } });
  });

  it('rejects disallowed sender origin with FORBIDDEN', async () => {
    const res = await executeValidatedHandler(
      testChannel,
      (input) => ({ echoed: input.text }),
      { text: 'hello' },
      'https://attacker.example.com',
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('FORBIDDEN');
    }
  });

  it('rejects invalid request payload with VALIDATION_ERROR', async () => {
    const res = await executeValidatedHandler(
      testChannel,
      (input) => ({ echoed: input.text }),
      { text: '' },
      'file:///index.html',
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('maps AppError thrown by handler', async () => {
    const res = await executeValidatedHandler(
      testChannel,
      () => {
        throw new AppError('NOT_FOUND', 'Item missing', 'corr-1');
      },
      { text: 'hello' },
      'file:///index.html',
    );
    expect(res).toEqual({
      ok: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Item missing',
        correlationId: 'corr-1',
      },
    });
  });

  it('maps unexpected errors to generic INTERNAL_ERROR', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await executeValidatedHandler(
      testChannel,
      () => {
        throw new Error('sensitive db details');
      },
      { text: 'hello' },
      'file:///index.html',
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('INTERNAL_ERROR');
      expect(res.error.message).not.toContain('sensitive');
    }
    spy.mockRestore();
  });

  it('detects response schema mismatch as INTERNAL_ERROR', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await executeValidatedHandler(
      testChannel,
      () => ({ wrongField: 123 }) as unknown as { echoed: string },
      { text: 'hello' },
      'file:///index.html',
    );
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.code).toBe('INTERNAL_ERROR');
    }
    spy.mockRestore();
  });
});
