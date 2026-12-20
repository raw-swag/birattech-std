import type { Clip, Keyframe } from '../model';
import { interpolateKeyframes } from '../ops/keyframes';

export function computeClipGain(
  clip: Clip,
  frame: number,
  envelopeKeyframes?: Keyframe[],
): number {
  const localFrame = frame - clip.startFrame;
  if (localFrame < 0 || localFrame >= clip.durationFrames) return 0;

  let gain = clip.audio.volume;
  if (envelopeKeyframes && envelopeKeyframes.length > 0) {
    gain = interpolateKeyframes(envelopeKeyframes, localFrame, gain);
  }

  const { fadeInFrames, fadeOutFrames } = clip.audio;
  if (fadeInFrames > 0 && localFrame < fadeInFrames) {
    gain *= localFrame / fadeInFrames;
  }
  const framesFromEnd = clip.durationFrames - localFrame;
  if (fadeOutFrames > 0 && framesFromEnd < fadeOutFrames) {
    gain *= Math.max(0, framesFromEnd / fadeOutFrames);
  }

  return Math.max(0, Math.min(2, gain));
}
