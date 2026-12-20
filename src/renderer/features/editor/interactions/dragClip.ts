import type { TimelineProject } from '@shared/timeline/model';
import { findSnapTarget } from './snap';

export type DragStatus = 'idle' | 'armed' | 'dragging' | 'cancelled';

export function computeClipDrop(
  project: TimelineProject,
  trackId: string,
  clipId: string,
  proposedStartFrame: number,
  snapTargets: number[],
  snapEnabled = true,
): { startFrame: number; valid: boolean; reason?: string } {
  const track = project.tracks.find((t) => t.id === trackId);
  const clip = track?.clips.find((c) => c.id === clipId);
  if (!track || !clip) {
    return { startFrame: 0, valid: false, reason: 'Track or clip not found' };
  }
  if (track.locked) {
    return { startFrame: clip.startFrame, valid: false, reason: 'Track is locked' };
  }

  const clamped = Math.max(0, Math.round(proposedStartFrame));
  const snapped = snapEnabled ? findSnapTarget(clamped, snapTargets) : { frame: clamped, snapped: false };
  const startFrame = snapped.frame;

  if (track.kind === 'video') {
    const endFrame = startFrame + clip.durationFrames;
    const overlaps = track.clips.some(
      (other) =>
        other.id !== clipId &&
        startFrame < other.startFrame + other.durationFrames &&
        endFrame > other.startFrame,
    );
    if (overlaps) {
      return {
        startFrame: clip.startFrame,
        valid: false,
        reason: 'Video clips cannot overlap on the same track',
      };
    }
  }

  return { startFrame, valid: true };
}
