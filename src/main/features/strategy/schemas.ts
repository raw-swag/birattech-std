import { z } from 'zod';

export const IdeaDraftSchema = z.object({
  title: z.string().min(1),
  objective: z.string().min(1),
  audience: z.string().min(1),
  pillar: z.string().min(1),
  hook: z.string().min(1),
  mainMessage: z.string().min(1),
  durationSec: z.number().int().min(5).max(90),
  scenes: z.array(z.string().min(1)).min(1),
  cta: z.string().min(1),
  productionRequirements: z.array(z.string()).default([]),
  rationale: z.string().min(1),
  evidence: z.array(z.string()).default([]),
  unverifiedClaims: z.array(z.string()).default([]),
});

export const StrategistPlanOutputSchema = z.object({
  ideas: z.array(IdeaDraftSchema).min(1),
});

export type IdeaDraft = z.infer<typeof IdeaDraftSchema>;
export type StrategistPlanOutput = z.infer<typeof StrategistPlanOutputSchema>;

export interface StrategistPlanInput {
  goal: string;
  pillarIds?: string[];
  count?: number;
  constraints?: string;
}
