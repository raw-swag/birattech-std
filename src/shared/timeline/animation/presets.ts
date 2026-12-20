import type { Clip, KeyframeEasing, KeyframeTracks } from '../model';
import { isStrategySupported, type AnimationCapabilities, type RenderStrategy } from './capabilities';

export interface AnimationPresetParams {
  durationFrames: number;
  easing: KeyframeEasing;
}

export interface AnimationPreset {
  id: string;
  name: string;
  renderStrategy: RenderStrategy;
  apply: (clip: Clip, params: AnimationPresetParams) => KeyframeTracks;
}

export const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: 'fade-in',
    name: 'Fade In',
    renderStrategy: 'keyframes',
    apply: (_clip, { durationFrames, easing }) => ({
      opacity: [
        { frame: 0, value: 0, easing },
        { frame: Math.max(1, durationFrames), value: 1, easing: 'linear' },
      ],
    }),
  },
  {
    id: 'slide-up',
    name: 'Slide Up',
    renderStrategy: 'keyframes',
    apply: (clip, { durationFrames, easing }) => ({
      y: [
        { frame: 0, value: clip.transform.y + 120, easing },
        { frame: Math.max(1, durationFrames), value: clip.transform.y, easing: 'linear' },
      ],
      opacity: [
        { frame: 0, value: 0, easing },
        { frame: Math.max(1, durationFrames), value: 1, easing: 'linear' },
      ],
    }),
  },
  {
    id: 'scale-pop',
    name: 'Scale Pop',
    renderStrategy: 'keyframes',
    apply: (clip, { durationFrames, easing }) => ({
      scale: [
        { frame: 0, value: 0.4, easing },
        { frame: Math.max(1, durationFrames), value: clip.transform.scale, easing: 'linear' },
      ],
    }),
  },
  {
    id: 'bounce-in',
    name: 'Bounce In',
    renderStrategy: 'keyframes',
    apply: (clip, { durationFrames }) => {
      const d = Math.max(3, durationFrames);
      return {
        scale: [
          { frame: 0, value: 0.3, easing: 'easeOut' },
          { frame: Math.round(d * 0.6), value: clip.transform.scale * 1.15, easing: 'easeInOut' },
          { frame: d, value: clip.transform.scale, easing: 'linear' },
        ],
      };
    },
  },
  {
    id: 'fade-out',
    name: 'Fade Out',
    renderStrategy: 'keyframes',
    apply: (clip, { durationFrames, easing }) => {
      const start = Math.max(0, clip.durationFrames - durationFrames);
      return {
        opacity: [
          { frame: start, value: 1, easing },
          { frame: clip.durationFrames, value: 0, easing: 'linear' },
        ],
      };
    },
  },
];

export function getSupportedPresets(caps?: AnimationCapabilities): AnimationPreset[] {
  return ANIMATION_PRESETS.filter((p) => isStrategySupported(p.renderStrategy, caps));
}

export function applyAnimationPreset(
  clip: Clip,
  presetId: string,
  params: AnimationPresetParams,
): Clip {
  const preset = ANIMATION_PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    throw new Error(`Unknown animation preset: ${presetId}`);
  }
  const generated = preset.apply(clip, params);
  return {
    ...clip,
    keyframes: {
      ...clip.keyframes,
      ...generated,
    },
  };
}
