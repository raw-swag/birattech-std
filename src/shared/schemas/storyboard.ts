import { z } from 'zod';

export const StoryboardShotSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().nonnegative(),
  durationSec: z.number().min(1).max(60),
  framing: z.string().min(1),
  requiredAssetQuery: z.string().default(''),
  matchedAssetId: z.string().nullable().default(null),
  needsAsset: z.boolean().default(true),
  textPlacementHint: z.string().default('center'),
  onScreenText: z.string().default(''),
  voiceoverText: z.string().default(''),
});

export const StoryboardSchema = z.object({
  title: z.string().min(1),
  shots: z.array(StoryboardShotSchema).min(1),
});

export type StoryboardShot = z.infer<typeof StoryboardShotSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;
