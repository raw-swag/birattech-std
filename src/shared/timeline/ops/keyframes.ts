import type { Keyframe, KeyframeEasing } from '../model';

export function applyEasing(t: number, easing: KeyframeEasing): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'hold':
      return 0;
    case 'easeIn':
      return clamped * clamped;
    case 'easeOut':
      return 1 - (1 - clamped) * (1 - clamped);
    case 'easeInOut':
      return clamped < 0.5
        ? 2 * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
    case 'linear':
    default:
      return clamped;
  }
}

export function interpolateKeyframes(
  keyframes: Keyframe[] | undefined,
  frame: number,
  fallbackValue: number,
): number {
  if (!keyframes || keyframes.length === 0) return fallbackValue;
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  const first = sorted[0]!;
  if (frame <= first.frame) return first.value;
  const last = sorted[sorted.length - 1]!;
  if (frame >= last.frame) return last.value;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i]!;
    const b = sorted[i + 1]!;
    if (frame >= a.frame && frame <= b.frame) {
      if (b.frame === a.frame) return b.value;
      const t = (frame - a.frame) / (b.frame - a.frame);
      const eased = applyEasing(t, a.easing);
      return a.value + (b.value - a.value) * eased;
    }
  }
  return fallbackValue;
}

export function upsertKeyframe(keyframes: Keyframe[] | undefined, kf: Keyframe): Keyframe[] {
  const list = keyframes ? [...keyframes] : [];
  const idx = list.findIndex((item) => item.frame === kf.frame);
  if (idx >= 0) {
    list[idx] = kf;
  } else {
    list.push(kf);
  }
  return list.sort((a, b) => a.frame - b.frame);
}

export function removeKeyframe(keyframes: Keyframe[] | undefined, frame: number): Keyframe[] {
  if (!keyframes) return [];
  return keyframes.filter((item) => item.frame !== frame);
}
