import { describe, expect, it } from 'vitest';
import { TimelineHistory } from '@shared/timeline/history';
import type { TimelineProject } from '@shared/timeline/model';

const project: TimelineProject = {
  schemaVersion: 2,
  id: 'p1',
  name: 'History Test',
  settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
  tracks: [
    {
      id: 't1',
      kind: 'video',
      name: 'Main',
      clips: [
        {
          id: 'c1',
          startFrame: 0,
          durationFrames: 60,
          sourceInUs: 0,
          sourceOutUs: 0,
          speed: 1,
          transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
          audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
        },
      ],
      muted: false,
      locked: false,
      order: 0,
    },
  ],
  assetsRef: [],
};

describe('TimelineHistory', () => {
  it('coalesces consecutive ops with the same coalesceKey and supports undo/redo', () => {
    const history = new TimelineHistory();
    let cur = history.execute(
      project,
      { type: 'moveClip', trackId: 't1', clipId: 'c1', startFrame: 10 },
      'drag-c1',
    );
    cur = history.execute(
      cur,
      { type: 'moveClip', trackId: 't1', clipId: 'c1', startFrame: 25 },
      'drag-c1',
    );

    expect(cur.tracks[0]?.clips[0]?.startFrame).toBe(25);
    cur = history.undo(cur);
    expect(cur.tracks[0]?.clips[0]?.startFrame).toBe(0);
    expect(history.canUndo()).toBe(false);

    cur = history.redo(cur);
    expect(cur.tracks[0]?.clips[0]?.startFrame).toBe(25);
  });
});
