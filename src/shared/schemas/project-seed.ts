import { z } from 'zod';

export const ProjectSeedSceneSchema = z.object({
  durationFrames: z.number().int().positive(),
  textOverlays: z.array(z.string()).default([]),
  voiceoverText: z.string().default(''),
  assetRef: z.string().optional(),
  placeholder: z.string().optional(),
});

export const ProjectSeedSchema = z.object({
  title: z.string().min(1),
  fps: z.number().int().positive().default(30),
  scenes: z.array(ProjectSeedSceneSchema).min(1),
});

export type ProjectSeedScene = z.infer<typeof ProjectSeedSceneSchema>;
export type ProjectSeed = z.infer<typeof ProjectSeedSchema>;
