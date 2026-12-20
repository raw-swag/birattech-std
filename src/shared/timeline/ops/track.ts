import type { TimelineProject, Track, TrackKind } from '../model';

export interface TrackValidationIssue {
  trackId: string;
  message: string;
}

export function createTrack(
  project: TimelineProject,
  kind: TrackKind,
  name?: string,
  id?: string,
): TimelineProject {
  const nextOrder = project.tracks.length;
  const track: Track = {
    id: id ?? `track-${Date.now()}-${nextOrder}`,
    kind,
    name: name ?? `${kind.charAt(0).toUpperCase()}${kind.slice(1)} ${nextOrder + 1}`,
    clips: [],
    muted: false,
    solo: false,
    locked: false,
    order: nextOrder,
  };
  return { ...project, tracks: [...project.tracks, track] };
}

export function deleteTrack(project: TimelineProject, trackId: string): TimelineProject {
  const remaining = project.tracks
    .filter((t) => t.id !== trackId)
    .map((t, index) => ({ ...t, order: index }));
  return { ...project, tracks: remaining };
}

export function reorderTracks(
  project: TimelineProject,
  trackId: string,
  newOrder: number,
): TimelineProject {
  const sorted = [...project.tracks].sort((a, b) => a.order - b.order);
  const currentIndex = sorted.findIndex((t) => t.id === trackId);
  if (currentIndex === -1) return project;

  const clamped = Math.max(0, Math.min(sorted.length - 1, newOrder));
  const [moved] = sorted.splice(currentIndex, 1);
  if (!moved) return project;
  sorted.splice(clamped, 0, moved);

  return {
    ...project,
    tracks: sorted.map((t, idx) => ({ ...t, order: idx })),
  };
}

export function toggleTrackFlag(
  project: TimelineProject,
  trackId: string,
  flag: 'muted' | 'solo' | 'locked',
): TimelineProject {
  return {
    ...project,
    tracks: project.tracks.map((t) =>
      t.id === trackId ? { ...t, [flag]: !(t[flag] ?? false) } : t,
    ),
  };
}

export function validateTrackRules(project: TimelineProject): TrackValidationIssue[] {
  const issues: TrackValidationIssue[] = [];
  for (const track of project.tracks) {
    if (track.kind === 'video' || track.kind === 'overlay' || track.kind === 'image') {
      const sorted = [...track.clips].sort((a, b) => a.startFrame - b.startFrame);
      for (let i = 0; i < sorted.length - 1; i++) {
        const curr = sorted[i]!;
        const next = sorted[i + 1]!;
        if (curr.startFrame + curr.durationFrames > next.startFrame) {
          issues.push({
            trackId: track.id,
            message: `Overlapping clips on track "${track.name}" (${curr.id} and ${next.id})`,
          });
        }
      }
    }
  }
  return issues;
}
