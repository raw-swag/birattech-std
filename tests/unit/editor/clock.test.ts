import { describe, expect, it } from 'vitest';
import { PlaybackClock } from '@renderer/features/editor/engine/clock';
import { computeActiveLayers } from '@renderer/features/editor/engine/compositor';
import type { TimelineProject } from '@shared/timeline/model';

describe('PlaybackClock', () => {
  it('advances frames deterministically, loops when enabled, and stops at end when disabled', () => {
    const clock = new PlaybackClock(30, 10, false);
    clock.play();
    expect(clock.tick(101)).toBe(3); // 101ms at 30fps = 3 frames
    expect(clock.tick(300)).toBe(9); // clamped at totalFrames - 1
    expect(clock.isPlaying()).toBe(false);

    clock.setConfig(30, 10, true);
    clock.seek(8);
    clock.play();
    expect(clock.tick(101)).toBe(1); // wraps around 8 -> 9 -> 0 -> 1
  });
});

describe('computeActiveLayers', () => {
  it('returns active non-muted clips sorted by track order', () => {
    const project: TimelineProject = {
      schemaVersion: 2,
      id: 'p1',
      name: 'Preview',
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [
        {
          id: 't2',
          kind: 'text',
          name: 'Text',
          order: 2,
          muted: false,
          locked: false,
          clips: [
            {
              id: 'c2',
              textContent: 'Hello',
              startFrame: 0,
              durationFrames: 30,
              sourceInUs: 0,
              sourceOutUs: 0,
              speed: 1,
              transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
            },
          ],
        },
        {
          id: 't1',
          kind: 'video',
          name: 'Video',
          order: 1,
          muted: false,
          locked: false,
          clips: [
            {
              id: 'c1',
              assetId: 'a1',
              startFrame: 0,
              durationFrames: 30,
              sourceInUs: 0,
              sourceOutUs: 0,
              speed: 1,
              transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
            },
          ],
        },
      ],
      assetsRef: [],
    };

    const layers = computeActiveLayers(project, 10);
    expect(layers.map((l) => l.clip.id)).toEqual(['c1', 'c2']);
  });
});
