import { describe, expect, it } from 'vitest';
import { checkCaptionCompliance } from '@main/features/scripts/captions';

describe('checkCaptionCompliance', () => {
  it('flags prohibited claims, unverified stats, and excessive hashtags', () => {
    const hashtags = Array.from({ length: 35 }, (_, i) => `#tag${i}`);
    const warnings = checkCaptionCompliance(
      'Guaranteed #1 results with 500+ clients!',
      hashtags,
      {
        prohibitedClaims: ['Guaranteed #1 results'],
        approvedFacts: [],
        maxHashtags: 30,
      },
    );

    expect(warnings.some((w) => w.includes('prohibited claim'))).toBe(true);
    expect(warnings.some((w) => w.includes('Unverified claim'))).toBe(true);
    expect(warnings.some((w) => w.includes('exceeds limit of 30'))).toBe(true);
  });

  it('returns no warnings for compliant caption within limits', () => {
    const warnings = checkCaptionCompliance('Practical local-first automation tips.', ['#automation'], {
      prohibitedClaims: ['Guaranteed #1'],
      approvedFacts: [],
    });
    expect(warnings).toEqual([]);
  });
});
