import type { Clip } from '../model';

export const MIN_CLIP_SPEED = 0.25;
export const MAX_CLIP_SPEED = 4.0;

export function clampClipSpeed(speed: number): number {
  return Math.max(MIN_CLIP_SPEED, Math.min(MAX_CLIP_SPEED, speed));
}

export function computeSpeedChange(clip: Clip, targetSpeed: number): Clip {
  const speed = clampClipSpeed(targetSpeed);
  const durationFrames = Math.max(1, Math.round(clip.durationFrames * (clip.speed / speed)));
  return { ...clip, speed, durationFrames };
}
