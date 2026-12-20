import type { TimelineProject, Transition } from '../model';

export function addTransition(
  project: TimelineProject,
  trackId: string,
  clipId: string,
  transition: Transition,
): TimelineProject {
  const track = project.tracks.find((t) => t.id === trackId);
  if (!track || track.locked) return project;

  const sorted = [...track.clips].sort((a, b) => a.startFrame - b.startFrame);
  const idx = sorted.findIndex((c) => c.id === clipId);
  if (idx === -1 || idx === sorted.length - 1) {
    throw new Error('Transition requires an adjacent next clip on the same track');
  }

  const curr = sorted[idx]!;
  const next = sorted[idx + 1]!;

  if (transition.durationFrames > curr.durationFrames || transition.durationFrames > next.durationFrames) {
    throw new Error('Transition duration cannot exceed adjacent clip length');
  }

  return {
    ...project,
    tracks: project.tracks.map((t) =>
      t.id === trackId
        ? {
            ...t,
            clips: t.clips.map((c) => (c.id === clipId ? { ...c, transitionOut: transition } : c)),
          }
        : t,
    ),
  };
}

export function removeTransition(
  project: TimelineProject,
  trackId: string,
  clipId: string,
): TimelineProject {
  return {
    ...project,
    tracks: project.tracks.map((t) =>
      t.id === trackId
        ? {
            ...t,
            clips: t.clips.map((c) => {
              if (c.id !== clipId) return c;
              const rest = { ...c };
              delete rest.transitionOut;
              return rest;
            }),
          }
        : t,
    ),
  };
}

export function computeTransitionProgress(
  frame: number,
  clipEndFrame: number,
  durationFrames: number,
  easing: 'linear' | 'ease-in-out' = 'linear',
): number {
  const start = clipEndFrame - durationFrames;
  if (frame <= start) return 0;
  if (frame >= clipEndFrame) return 1;
  const t = (frame - start) / durationFrames;
  if (easing === 'ease-in-out') {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }
  return t;
}
