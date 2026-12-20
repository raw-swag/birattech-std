import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { framesToTimecode, framesToUs, usToFrames } from '@shared/timeline/time';

describe('timeline time math', () => {
  it('roundtrips frames <-> microseconds at 30fps', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100_000 }), (frames) => {
        const us = framesToUs(frames, 30);
        expect(usToFrames(us, 30)).toBe(frames);
      }),
    );
  });

  it('formats timecode HH:MM:SS:FF', () => {
    expect(framesToTimecode(0, 30)).toBe('00:00:00:00');
    expect(framesToTimecode(90, 30)).toBe('00:00:03:00');
    expect(framesToTimecode(3600 * 30 + 15, 30)).toBe('01:00:00:15');
  });
});
