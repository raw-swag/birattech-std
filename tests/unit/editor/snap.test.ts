import { describe, expect, it } from 'vitest';
import { computeTransformDrag } from '@renderer/features/editor/interactions/canvasHandles';
import { computeClipDrop } from '@renderer/features/editor/interactions/dragClip';
import { findSnapTarget } from '@renderer/features/editor/interactions/snap';
import { TimelineHistory } from '@shared/timeline/history';
import type { TimelineProject } from '@shared/timeline/model';

const project: TimelineProject = {
  schemaVersion: 2,
  id: 'p1',
  name: 'Drag Test',
  settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
  tracks: [
    {
      id: 't1',
      kind: 'video',
      name: 'Main',
      muted: false,
      locked: false,
      order: 0,
      clips: [
        {
          id: 'c1',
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
          startFrame: 60,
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

describe('snap, dragClip & canvasHandles', () => {
  it('snaps within thresholdFrames and returns guideFrame', () => {
    const hit = findSnapTarget(58, [0, 30, 60], 5);
    expect(hit).toEqual({ frame: 60, snapped: true, guideFrame: 60 });

    const miss = findSnapTarget(45, [0, 30, 60], 5);
    expect(miss).toEqual({ frame: 45, snapped: false });
  });

  it('prevents overlapping video clips on drop', () => {
    const invalid = computeClipDrop(project, 't1', 'c1', 50, [], false);
    expect(invalid.valid).toBe(false);

    const valid = computeClipDrop(project, 't1', 'c1', 100, [], false);
    expect(valid.valid).toBe(true);
    expect(valid.startFrame).toBe(100);
  });

  it('reverts a coalesced drag in one undo', () => {
    const history = new TimelineHistory();
    let cur = history.execute(project, { type: 'moveClip', trackId: 't1', clipId: 'c1', startFrame: 10 }, 'drag-1');
    cur = history.execute(cur, { type: 'moveClip', trackId: 't1', clipId: 'c1', startFrame: 20 }, 'drag-1');
    expect(cur.tracks[0]?.clips[0]?.startFrame).toBe(20);

    cur = history.undo(cur);
    expect(cur.tracks[0]?.clips[0]?.startFrame).toBe(0);
  });

  it('computes canvas handle transforms', () => {
    const moved = computeTransformDrag({ x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }, 12, -8, 'move');
    expect(moved.x).toBe(12);
    expect(moved.y).toBe(-8);

    const scaled = computeTransformDrag({ x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }, 100, 50, 'scale', true);
    expect(scaled.scale).toBe(1.5);
  });
});
