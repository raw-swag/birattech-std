import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Clip, TimelineProject } from '@shared/timeline/model';
import { applyOp } from '@shared/timeline/ops';

const baseClip: Clip = {
  id: 'c1',
  assetId: 'a1',
  startFrame: 0,
  durationFrames: 90,
  sourceInUs: 0,
  sourceOutUs: 3_000_000,
  speed: 1,
  transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
  audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
};

const baseProject: TimelineProject = {
  schemaVersion: 2,
  id: 'p1',
  name: 'Test',
  settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
  tracks: [{ id: 't1', kind: 'video', name: 'Main', clips: [baseClip], muted: false, locked: false, order: 0 }],
  assetsRef: ['a1'],
};

describe('timeline ops & inverses', () => {
  it('satisfies applyOp(op) then applyOp(inverse) == identity for moveClip & trimClip', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.integer({ min: 1, max: 500 }),
        (newStart, newDur) => {
          const moved = applyOp(baseProject, {
            type: 'moveClip',
            trackId: 't1',
            clipId: 'c1',
            startFrame: newStart,
          });
          const restoredMove = applyOp(moved.project, moved.inverse);
          expect(restoredMove.project).toEqual(baseProject);

          const trimmed = applyOp(baseProject, {
            type: 'trimClip',
            trackId: 't1',
            clipId: 'c1',
            startFrame: newStart,
            durationFrames: newDur,
          });
          const restoredTrim = applyOp(trimmed.project, trimmed.inverse);
          expect(restoredTrim.project).toEqual(baseProject);
        },
      ),
    );
  });

  it('splitClip preserves total duration', () => {
    const { project } = applyOp(baseProject, {
      type: 'splitClip',
      trackId: 't1',
      clipId: 'c1',
      atFrame: 30,
      rightClipId: 'c2',
    });
    const clips = project.tracks[0]!.clips;
    expect(clips.length).toBe(2);
    expect(clips[0]!.durationFrames + clips[1]!.durationFrames).toBe(90);
  });
});
