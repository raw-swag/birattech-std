import { z } from 'zod';

export const ScriptSceneSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().nonnegative(),
  durationSec: z.number().min(1).max(60),
  voiceover: z.string(),
  onScreenText: z.string(),
  visualDirection: z.string(),
  transition: z.string().default('cut'),
  soundSuggestion: z.string().default(''),
});

export const ScriptContentSchema = z.object({
  hooks: z.array(z.string().min(1)).min(1),
  selectedHookIndex: z.number().int().nonnegative().default(0),
  scenes: z.array(ScriptSceneSchema).min(1),
  voiceover: z.string().default(''),
  cta: z.string().default(''),
  caption: z.string().default(''),
  hashtags: z.array(z.string()).default([]),
});

export type ScriptScene = z.infer<typeof ScriptSceneSchema>;
export type ScriptContent = z.infer<typeof ScriptContentSchema>;

export interface ScriptTimingWarning {
  code: 'DURATION_MISMATCH' | 'SPEAKING_RATE_HIGH';
  message: string;
}

export function validateScriptTiming(
  scenes: ScriptScene[],
  targetDurationSec: number,
  toleranceSec = 5,
): ScriptTimingWarning[] {
  const warnings: ScriptTimingWarning[] = [];
  const totalSec = scenes.reduce((sum, s) => sum + s.durationSec, 0);
  if (Math.abs(totalSec - targetDurationSec) > toleranceSec) {
    warnings.push({
      code: 'DURATION_MISMATCH',
      message: `Scene durations sum to ${totalSec}s, which differs from target ${targetDurationSec}s by more than ${toleranceSec}s.`,
    });
  }

  for (const scene of scenes) {
    const words = scene.voiceover.trim().split(/\s+/).filter(Boolean).length;
    const wps = words / Math.max(1, scene.durationSec);
    if (wps > 3.5) {
      warnings.push({
        code: 'SPEAKING_RATE_HIGH',
        message: `Scene ${scene.order + 1} has ${words} words in ${scene.durationSec}s (${wps.toFixed(1)} wps > 3.5 wps).`,
      });
    }
  }

  return warnings;
}
