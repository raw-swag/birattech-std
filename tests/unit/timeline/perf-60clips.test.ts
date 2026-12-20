import { describe, expect, it } from 'vitest';
import type { TimelineProject } from '@shared/timeline/model';
import { validateTrackRules } from '@shared/timeline/ops/track';

describe('Phase 4.9 60-clip project audit', () => {
  it('validates a 60-clip multi-track timeline within 50ms', () => {
    const clips = Array.from({ length: 60 }, (_, i) => ({
      id: `clip-${i}`,
      assetId: `asset-${i % 10}`,
      startFrame: i * 30,
      durationFrames: 30,
      sourceInUs: 0,
      sourceOutUs: 1_000_000,
      speed: 1,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
    }));

    const project: TimelineProject = {
      schemaVersion: 2,
      id: 'perf-60',
      name: '60 Clip Project',
      settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
      tracks: [
        {
          id: 't1',
          kind: 'video',
          name: 'Main Video',
          muted: false,
          locked: false,
          order: 0,
          clips,
        },
      ],
      assetsRef: [],
    };

    const start = performance.now();
    const issues = validateTrackRules(project);
    const elapsedMs = performance.now() - start;

    expect(issues).toHaveLength(0);
    expect(elapsedMs).toBeLessThan(50);
  });
});
