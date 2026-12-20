import type { Clip, TimelineProject, Track } from './model';
import { framesToUs } from './time';

export type TimelineOp =
  | { type: 'addTrack'; track: Track }
  | { type: 'removeTrack'; trackId: string }
  | { type: 'addClip'; trackId: string; clip: Clip }
  | { type: 'removeClip'; trackId: string; clipId: string }
  | { type: 'moveClip'; trackId: string; clipId: string; startFrame: number }
  | { type: 'trimClip'; trackId: string; clipId: string; startFrame: number; durationFrames: number }
  | { type: 'splitClip'; trackId: string; clipId: string; atFrame: number; rightClipId: string }
  | { type: 'setClipProperty'; trackId: string; clipId: string; patch: Partial<Clip> };

export function applyOp(
  project: TimelineProject,
  op: TimelineOp,
): { project: TimelineProject; inverse: TimelineOp } {
  switch (op.type) {
    case 'addTrack': {
      return {
        project: { ...project, tracks: [...project.tracks, op.track] },
        inverse: { type: 'removeTrack', trackId: op.track.id },
      };
    }
    case 'removeTrack': {
      const target = project.tracks.find((t) => t.id === op.trackId);
      if (!target) throw new Error(`Track "${op.trackId}" not found`);
      return {
        project: { ...project, tracks: project.tracks.filter((t) => t.id !== op.trackId) },
        inverse: { type: 'addTrack', track: target },
      };
    }
    case 'addClip': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      if (!track) throw new Error(`Track "${op.trackId}" not found`);
      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId ? { ...t, clips: [...t.clips, op.clip] } : t,
          ),
        },
        inverse: { type: 'removeClip', trackId: op.trackId, clipId: op.clip.id },
      };
    }
    case 'removeClip': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      const clip = track?.clips.find((c) => c.id === op.clipId);
      if (!track || !clip) throw new Error(`Clip "${op.clipId}" not found`);
      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId ? { ...t, clips: t.clips.filter((c) => c.id !== op.clipId) } : t,
          ),
        },
        inverse: { type: 'addClip', trackId: op.trackId, clip },
      };
    }
    case 'moveClip': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      const clip = track?.clips.find((c) => c.id === op.clipId);
      if (!track || !clip) throw new Error(`Clip "${op.clipId}" not found`);
      const prevStart = clip.startFrame;
      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId
              ? {
                  ...t,
                  clips: t.clips.map((c) =>
                    c.id === op.clipId ? { ...c, startFrame: Math.max(0, op.startFrame) } : c,
                  ),
                }
              : t,
          ),
        },
        inverse: { type: 'moveClip', trackId: op.trackId, clipId: op.clipId, startFrame: prevStart },
      };
    }
    case 'trimClip': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      const clip = track?.clips.find((c) => c.id === op.clipId);
      if (!track || !clip) throw new Error(`Clip "${op.clipId}" not found`);
      if (op.durationFrames <= 0) throw new Error('durationFrames must be positive');
      const prevStart = clip.startFrame;
      const prevDur = clip.durationFrames;
      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId
              ? {
                  ...t,
                  clips: t.clips.map((c) =>
                    c.id === op.clipId
                      ? { ...c, startFrame: Math.max(0, op.startFrame), durationFrames: op.durationFrames }
                      : c,
                  ),
                }
              : t,
          ),
        },
        inverse: {
          type: 'trimClip',
          trackId: op.trackId,
          clipId: op.clipId,
          startFrame: prevStart,
          durationFrames: prevDur,
        },
      };
    }
    case 'splitClip': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      const clip = track?.clips.find((c) => c.id === op.clipId);
      if (!track || !clip) throw new Error(`Clip "${op.clipId}" not found`);
      if (op.atFrame <= clip.startFrame || op.atFrame >= clip.startFrame + clip.durationFrames) {
        throw new Error('Split frame must be strictly inside clip bounds');
      }
      const leftDur = op.atFrame - clip.startFrame;
      const rightDur = clip.durationFrames - leftDur;
      const splitOffsetUs = framesToUs(leftDur, project.settings.fps);

      const leftClip: Clip = { ...clip, durationFrames: leftDur };
      const rightClip: Clip = {
        ...clip,
        id: op.rightClipId,
        startFrame: op.atFrame,
        durationFrames: rightDur,
        sourceInUs: clip.sourceInUs + splitOffsetUs,
      };

      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId
              ? {
                  ...t,
                  clips: t.clips.flatMap((c) => (c.id === op.clipId ? [leftClip, rightClip] : [c])),
                }
              : t,
          ),
        },
        inverse: { type: 'removeClip', trackId: op.trackId, clipId: op.rightClipId },
      };
    }
    case 'setClipProperty': {
      const track = project.tracks.find((t) => t.id === op.trackId);
      const clip = track?.clips.find((c) => c.id === op.clipId);
      if (!track || !clip) throw new Error(`Clip "${op.clipId}" not found`);
      const prevPatch: Partial<Clip> = {};
      for (const k of Object.keys(op.patch) as Array<keyof Clip>) {
        (prevPatch as Record<string, unknown>)[k] = clip[k];
      }
      return {
        project: {
          ...project,
          tracks: project.tracks.map((t) =>
            t.id === op.trackId
              ? {
                  ...t,
                  clips: t.clips.map((c) => (c.id === op.clipId ? { ...c, ...op.patch } : c)),
                }
              : t,
          ),
        },
        inverse: { type: 'setClipProperty', trackId: op.trackId, clipId: op.clipId, patch: prevPatch },
      };
    }
  }
}
