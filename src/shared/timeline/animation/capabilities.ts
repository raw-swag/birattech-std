export type RenderStrategy = 'keyframes' | 'ass' | 'segments';

export interface AnimationCapabilities {
  keyframes: boolean;
  ass: boolean;
  segments: boolean;
}

export const DEFAULT_ANIMATION_CAPABILITIES: AnimationCapabilities = {
  keyframes: true,
  ass: true,
  segments: false,
};

export function isStrategySupported(
  strategy: RenderStrategy,
  caps: AnimationCapabilities = DEFAULT_ANIMATION_CAPABILITIES,
): boolean {
  return caps[strategy];
}
