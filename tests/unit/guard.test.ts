import { describe, expect, it } from 'vitest';
import { findUnverifiedClaims } from '@main/features/strategy/guard';

describe('findUnverifiedClaims', () => {
  it('flags fabricated percentages, client counts, awards, and superlatives', () => {
    const text = 'We have 500+ clients, 99.9% uptime, and an award-winning #1 platform.';
    const claims = findUnverifiedClaims(text, ['We build custom software.']);
    expect(claims.length).toBeGreaterThanOrEqual(3);
    expect(claims).toContain('99.9%');
    expect(claims).toContain('500+ clients');
  });

  it('allows claims that appear in approved facts', () => {
    const text = 'Achieved 99.9% uptime for our local-first suite.';
    const claims = findUnverifiedClaims(text, ['Achieved 99.9% uptime in internal benchmarks.']);
    expect(claims).toEqual([]);
  });
});
