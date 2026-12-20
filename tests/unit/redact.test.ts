import { describe, expect, it } from 'vitest';
import { redactString, redactValue } from '@main/core/redact';

describe('redact', () => {
  it('redacts bearer and long token patterns in strings', () => {
    expect(redactString('Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abc.def')).toBe(
      'Authorization: Bearer [REDACTED]',
    );
    expect(redactString('token=EAA1234567890abcdef12345')).toBe('token=[REDACTED]');
  });

  it('redacts sensitive keys in nested objects and arrays case-insensitively', () => {
    const input = {
      user: 'biratech',
      Access_Token: 'secret-value-1',
      nested: {
        PASSWORD: 'my-password',
        items: [{ authorization: 'Bearer xyz123456' }, { safe: 'ok' }],
      },
    };

    expect(redactValue(input)).toEqual({
      user: 'biratech',
      Access_Token: '[REDACTED]',
      nested: {
        PASSWORD: '[REDACTED]',
        items: [{ authorization: '[REDACTED]' }, { safe: 'ok' }],
      },
    });
  });
});
