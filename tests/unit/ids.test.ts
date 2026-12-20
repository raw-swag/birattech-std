import { describe, expect, it } from 'vitest';
import { createId } from '@shared/ids';

describe('createId', () => {
  it('generates unique non-empty UUID strings', () => {
    const first = createId();
    const second = createId();

    expect(first).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    expect(second).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    expect(first).not.toBe(second);
  });
});
