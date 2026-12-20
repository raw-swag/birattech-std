import { describe, expect, it } from 'vitest';
import type { TimelineProject } from '@shared/timeline/model';
import { buildRenderPlan } from '@shared/render/plan';
import { runExportPreflight } from '@shared/render/preflight';
import { parseFfmpegProgressLine } from '@main/features/render/ffmpegRunner';

function makeProject(durationFrames = 90): TimelineProject {
  return {
    schemaVersion: 2,
    id: 'p1',
    name: 'Render Test',
    settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
    tracks: [
      {
        id: 't1',
        kind: 'video',
        name: 'Video',
        muted: false,
        locked: false,
        order: 0,
        clips:
          durationFrames > 0
            ? [
                {
                  id: 'c1',
                  startFrame: 0,
                  durationFrames,
                  sourceInUs: 0,
                  sourceOutUs: 0,
                  speed: 1,
                  transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
                  audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
                },
              ]
            : [],
      },
    ],
    assetsRef: [],
  };
}

describe('Render plan, preflight & progress parser', () => {
  it('builds deterministic FFmpeg args for Instagram Reels 1080p', () => {
    const plan = buildRenderPlan(makeProject(90), 'instagram-reels-1080p', 'out.mp4');
    expect(plan.totalFrames).toBe(90);
    expect(plan.durationSec).toBe(3);
    expect(plan.args).toContain('libx264');
    expect(plan.args).toContain('aac');
    expect(plan.args).toContain('out.mp4');
  });

  it('flags empty timeline and >90s Reels duration in preflight', () => {
    const emptyIssues = runExportPreflight(makeProject(0));
    expect(emptyIssues.some((i) => i.severity === 'error')).toBe(true);

    const longIssues = runExportPreflight(makeProject(30 * 95));
    expect(longIssues.some((i) => i.severity === 'warning')).toBe(true);
  });

  it('parses FFmpeg out_time_us progress lines', () => {
    expect(parseFfmpegProgressLine('out_time_us=1500000')).toBe(1_500_000);
    expect(parseFfmpegProgressLine('frame=45')).toBeNull();
  });
});
