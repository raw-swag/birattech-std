import { describe, expect, it } from 'vitest';
import { contrastRatio, normalizeHex } from '@shared/schemas/brand-tokens';

describe('hex & contrast utilities', () => {
  it('normalizes 3-digit and 6-digit hex colors', () => {
    expect(normalizeHex('#abc')).toBe('#AABBCC');
    expect(normalizeHex('0f2544')).toBe('#0F2544');
    expect(() => normalizeHex('zzzzzz')).toThrow(/Invalid hex/);
  });

  it('computes WCAG contrast ratios accurately', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBe(1);
    expect(contrastRatio('#0F172A', '#FFFFFF')).toBeGreaterThan(15);
  });
});
