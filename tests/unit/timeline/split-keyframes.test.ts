import { describe, expect, it } from 'vitest';
import type { Clip, Track } from '@shared/timeline/model';
import { rippleDeleteClip } from '@shared/timeline/ops/ripple';
import { computeSpeedChange, MAX_CLIP_SPEED, MIN_CLIP_SPEED } from '@shared/timeline/ops/speed';

const makeClip = (id: string, startFrame: number, durationFrames: number): Clip => ({
  id,
  startFrame,
  durationFrames,
  sourceInUs: 0,
  sourceOutUs: 0,
  speed: 1,
  transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
  audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
});

describe('speed & rippleDelete ops', () => {
  it('clamps clip speed and recomputes durationFrames', () => {
    const clip = makeClip('c1', 0, 60);
    const faster = computeSpeedChange(clip, 2);
    expect(faster.speed).toBe(2);
    expect(faster.durationFrames).toBe(30);

    const tooSlow = computeSpeedChange(clip, 0.01);
    expect(tooSlow.speed).toBe(MIN_CLIP_SPEED);

    const tooFast = computeSpeedChange(clip, 10);
    expect(tooFast.speed).toBe(MAX_CLIP_SPEED);
  });

  it('rippleDeleteClip removes clip and shifts subsequent clips left', () => {
    const track: Track = {
      id: 't1',
      kind: 'video',
      name: 'Main',
      muted: false,
      locked: false,
      order: 0,
      clips: [makeClip('c1', 0, 30), makeClip('c2', 30, 40), makeClip('c3', 70, 20)],
    };

    const next = rippleDeleteClip(track, 'c2');
    expect(next.clips.map((c) => c.id)).toEqual(['c1', 'c3']);
    expect(next.clips[1]?.startFrame).toBe(30); // 70 - 40
  });
});
