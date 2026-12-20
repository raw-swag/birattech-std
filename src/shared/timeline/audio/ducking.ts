import type { TimelineProject } from '../model';

export interface DuckingConfig {
  duckAmount: number; // e.g. 0.35 means reduce music to 35% when voiceover active
}

export function isVoiceoverActiveAtFrame(project: TimelineProject, frame: number): boolean {
  for (const track of project.tracks) {
    if (track.kind !== 'voiceover' || track.muted) continue;
    for (const clip of track.clips) {
      if (frame >= clip.startFrame && frame < clip.startFrame + clip.durationFrames) {
        return true;
      }
    }
  }
  return false;
}

export function computeDuckingGain(
  project: TimelineProject,
  frame: number,
  config: DuckingConfig = { duckAmount: 0.35 },
): number {
  return isVoiceoverActiveAtFrame(project, frame)
    ? Math.max(0, Math.min(1, config.duckAmount))
    : 1;
}
