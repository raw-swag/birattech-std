import { describe, expect, it } from 'vitest';
import type { Clip, TimelineProject } from '@shared/timeline/model';
import { computeClipGain } from '@shared/timeline/audio/envelope';
import { computeDuckingGain } from '@shared/timeline/audio/ducking';

function makeClip(overrides: Partial<Clip> = {}): Clip {
  return {
    id: 'c1',
    startFrame: 0,
    durationFrames: 30,
    sourceInUs: 0,
    sourceOutUs: 1_000_000,
    speed: 1,
    transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
    audio: { volume: 1, fadeInFrames: 10, fadeOutFrames: 10 },
    ...overrides,
  };
}

describe('audio envelope and ducking', () => {
  it('applies fade-in and fade-out ramps', () => {
    const clip = makeClip();
    expect(computeClipGain(clip, 0)).toBeCloseTo(0, 5);
    expect(computeClipGain(clip, 5)).toBeCloseTo(0.5, 5);
    expect(computeClipGain(clip, 15)).toBeCloseTo(1, 5);
    expect(computeClipGain(clip, 25)).toBeCloseTo(0.5, 5);
  });

  it('ducks music when voiceover is active and unmuted', () => {
    const project: TimelineProject = {
      schemaVersion: 2,
      id: 'p1',
      name: 'Audio Test',
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [
        {
          id: 'vo',
          kind: 'voiceover',
          name: 'VO',
          muted: false,
          locked: false,
          order: 0,
          clips: [makeClip({ id: 'vo1', startFrame: 10, durationFrames: 20 })],
        },
      ],
      assetsRef: [],
    };

    expect(computeDuckingGain(project, 5)).toBe(1);
    expect(computeDuckingGain(project, 15)).toBe(0.35);
  });
});
