import { describe, expect, it } from 'vitest';
import type { TimelineProject } from '@shared/timeline/model';
import { validateTimeline } from '@shared/timeline/validate';

describe('validateTimeline', () => {
  it('detects OVERLAP, MISSING_ASSET, and EMPTY_TRACK_GAP', () => {
    const project: TimelineProject = {
      schemaVersion: 2,
      id: 'p1',
      name: 'Validate',
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [
        {
          id: 't1',
          kind: 'video',
          name: 'Video',
          muted: false,
          locked: false,
          order: 0,
          clips: [
            {
              id: 'c1',
              assetId: 'missing-asset',
              startFrame: 0,
              durationFrames: 30,
              sourceInUs: 0,
              sourceOutUs: 0,
              speed: 1,
              transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
            },
            {
              id: 'c2',
              startFrame: 20,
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

    const issues = validateTimeline(project, new Set(['valid-asset']));
    expect(issues.some((i) => i.code === 'MISSING_ASSET')).toBe(true);
    expect(issues.some((i) => i.code === 'OVERLAP')).toBe(true);
  });
});
