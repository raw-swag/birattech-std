import { describe, expect, it } from 'vitest';
import { TRACK_KINDS, type TimelineProject } from '@shared/timeline/model';
import {
  createTrack,
  deleteTrack,
  reorderTracks,
  toggleTrackFlag,
  validateTrackRules,
} from '@shared/timeline/ops/track';
import {
  addTransition,
  computeTransitionProgress,
  removeTransition,
} from '@shared/timeline/ops/transition';

function makeBaseProject(): TimelineProject {
  return {
    schemaVersion: 2,
    id: 'proj-1',
    name: 'Test',
    settings: { width: 1080, height: 1920, fps: 30, sampleRate: 48000 },
    tracks: [],
    assetsRef: [],
  };
}

describe('multi-track and transitions', () => {
  it('supports creating, reordering, toggling, and deleting all 8 track kinds', () => {
    let project = makeBaseProject();
    for (const kind of TRACK_KINDS) {
      project = createTrack(project, kind, `Track ${kind}`, `t-${kind}`);
    }
    expect(project.tracks).toHaveLength(8);

    project = reorderTracks(project, 't-sfx', 0);
    expect(project.tracks.find((t) => t.id === 't-sfx')?.order).toBe(0);

    project = toggleTrackFlag(project, 't-video', 'solo');
    expect(project.tracks.find((t) => t.id === 't-video')?.solo).toBe(true);

    project = deleteTrack(project, 't-sfx');
    expect(project.tracks).toHaveLength(7);
  });

  it('enforces transition duration constraints and computes crossfade midpoint', () => {
    let project = makeBaseProject();
    project = {
      ...project,
      tracks: [
        {
          id: 't1',
          kind: 'video',
          name: 'Video 1',
          muted: false,
          solo: false,
          locked: false,
          order: 0,
          clips: [
            {
              id: 'c1',
              startFrame: 0,
              durationFrames: 30,
              sourceInUs: 0,
              sourceOutUs: 1_000_000,
              speed: 1,
              transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
            },
            {
              id: 'c2',
              startFrame: 30,
              durationFrames: 30,
              sourceInUs: 0,
              sourceOutUs: 1_000_000,
              speed: 1,
              transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
              audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
            },
          ],
        },
      ],
    };

    expect(() =>
      addTransition(project, 't1', 'c1', {
        type: 'crossfade',
        durationFrames: 40,
        easing: 'linear',
        params: {},
      }),
    ).toThrow(/exceed adjacent clip length/);

    project = addTransition(project, 't1', 'c1', {
      type: 'crossfade',
      durationFrames: 10,
      easing: 'linear',
      params: {},
    });

    const progressAtMidpoint = computeTransitionProgress(25, 30, 10, 'linear');
    expect(progressAtMidpoint).toBeCloseTo(0.5, 5);
    expect(1 - progressAtMidpoint).toBeCloseTo(0.5, 5);

    project = removeTransition(project, 't1', 'c1');
    expect(project.tracks[0]?.clips[0]?.transitionOut).toBeUndefined();
    expect(validateTrackRules(project)).toHaveLength(0);
  });
});
