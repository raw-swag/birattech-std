import { describe, expect, it } from 'vitest';
import { layoutTextLines } from '@shared/timeline/text/layout';

describe('layoutTextLines', () => {
  it('wraps long text deterministically into explicit lines', () => {
    const result = layoutTextLines({
      text: 'Biratech Reel Studio builds local first Instagram Reels',
      fontSize: 40,
      lineHeight: 1.25,
      maxWidth: 400,
    });

    expect(result.lines.length).toBeGreaterThan(1);
    expect(result.lineHeightPx).toBe(50);
    expect(result.totalHeight).toBe(result.lines.length * 50);
  });

  it('preserves explicit newline breaks', () => {
    const result = layoutTextLines({
      text: 'Line one\nLine two',
      fontSize: 32,
      lineHeight: 1.2,
      maxWidth: 900,
    });

    expect(result.lines).toEqual(['Line one', 'Line two']);
  });
});
