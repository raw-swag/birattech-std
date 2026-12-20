import { describe, expect, it } from 'vitest';
import type { Clip } from '@shared/timeline/model';
import {
  ANIMATION_PRESETS,
  applyAnimationPreset,
  getSupportedPresets,
} from '@shared/timeline/animation/presets';

function makeClip(): Clip {
  return {
    id: 'c1',
    textContent: 'Hello',
    startFrame: 0,
    durationFrames: 60,
    sourceInUs: 0,
    sourceOutUs: 0,
    speed: 1,
    transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
    audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
  };
}

describe('Animation presets', () => {
  it('generates deterministic keyframes for every supported preset', () => {
    const clip = makeClip();
    const supported = getSupportedPresets();
    expect(supported.length).toBe(ANIMATION_PRESETS.length);

    for (const preset of supported) {
      const a = applyAnimationPreset(clip, preset.id, { durationFrames: 15, easing: 'easeOut' });
      const b = applyAnimationPreset(clip, preset.id, { durationFrames: 15, easing: 'easeOut' });
      expect(a.keyframes).toEqual(b.keyframes);
      expect(Object.keys(a.keyframes ?? {}).length).toBeGreaterThan(0);
    }
  });

  it('filters out unsupported strategies', () => {
    const none = getSupportedPresets({ keyframes: false, ass: false, segments: false });
    expect(none).toHaveLength(0);
  });
});
