import type { Track } from '../model';

export function rippleDeleteClip(track: Track, clipId: string): Track {
  const target = track.clips.find((c) => c.id === clipId);
  if (!target) throw new Error(`Clip "${clipId}" not found`);

  const shift = target.durationFrames;
  const targetEnd = target.startFrame + target.durationFrames;

  return {
    ...track,
    clips: track.clips
      .filter((c) => c.id !== clipId)
      .map((c) =>
        c.startFrame >= targetEnd ? { ...c, startFrame: Math.max(0, c.startFrame - shift) } : c,
      ),
  };
}
