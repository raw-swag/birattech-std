import { describe, expect, it } from 'vitest';
import {
  applyEasing,
  interpolateKeyframes,
  removeKeyframe,
  upsertKeyframe,
} from '@shared/timeline/ops/keyframes';

describe('keyframe interpolation and ops', () => {
  it('interpolates linear, easeIn, easeOut, easeInOut, and hold keyframes', () => {
    const kfs = [
      { frame: 0, value: 0, easing: 'linear' as const },
      { frame: 10, value: 100, easing: 'hold' as const },
      { frame: 20, value: 200, easing: 'linear' as const },
    ];

    expect(interpolateKeyframes(kfs, -5, 42)).toBe(0);
    expect(interpolateKeyframes(kfs, 5, 42)).toBe(50);
    expect(interpolateKeyframes(kfs, 15, 42)).toBe(100);
    expect(interpolateKeyframes(kfs, 25, 42)).toBe(200);
    expect(applyEasing(0.5, 'easeIn')).toBe(0.25);
    expect(applyEasing(0.5, 'easeOut')).toBe(0.75);
    expect(applyEasing(0.5, 'easeInOut')).toBe(0.5);
  });

  it('upserts and removes keyframes sorted by frame', () => {
    let list = upsertKeyframe([], { frame: 20, value: 1, easing: 'linear' });
    list = upsertKeyframe(list, { frame: 5, value: 0, easing: 'easeIn' });
    list = upsertKeyframe(list, { frame: 20, value: 0.5, easing: 'easeOut' });

    expect(list).toHaveLength(2);
    expect(list[0]?.frame).toBe(5);
    expect(list[1]?.value).toBe(0.5);

    list = removeKeyframe(list, 5);
    expect(list).toHaveLength(1);
    expect(list[0]?.frame).toBe(20);
  });
});
