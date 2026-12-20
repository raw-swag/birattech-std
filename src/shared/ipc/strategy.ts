import { z } from 'zod';
import { defineChannel } from './define';

export const IdeaRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  objective: z.string(),
  audience: z.string(),
  pillarId: z.string().nullable(),
  hook: z.string(),
  mainMessage: z.string(),
  durationS: z.number().int(),
  scenes: z.array(z.string()),
  cta: z.string(),
  productionRequirements: z.array(z.string()),
  priorityScore: z.number(),
  scoreBreakdown: z.object({
    brandFit: z.number(),
    audienceRelevance: z.number(),
    hookStrength: z.number(),
    productionFeasibility: z.number(),
    variety: z.number(),
    evidenceSupport: z.number(),
  }),
  rationale: z.string(),
  evidence: z.array(z.string()),
  status: z.enum(['suggested', 'accepted', 'rejected', 'edited', 'produced']),
  rejectReason: z.string().nullable(),
  generationId: z.string().nullable(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
});

export const STRATEGY_CHANNELS = {
  'strategy:listIdeas': defineChannel({
    name: 'strategy:listIdeas',
    request: z.object({
      status: z.enum(['suggested', 'accepted', 'rejected', 'edited', 'produced']).optional(),
    }),
    response: z.object({
      ideas: z.array(IdeaRecordSchema),
    }),
  }),
  'strategy:generateIdeas': defineChannel({
    name: 'strategy:generateIdeas',
    request: z.object({
      providerId: z.string().min(1),
      model: z.string().min(1),
      goal: z.string().min(1),
      count: z.number().int().min(1).max(10).default(3),
    }),
    response: z.object({
      ideas: z.array(IdeaRecordSchema),
    }),
  }),
  'strategy:updateIdeaStatus': defineChannel({
    name: 'strategy:updateIdeaStatus',
    request: z.object({
      id: z.string().min(1),
      status: z.enum(['suggested', 'accepted', 'rejected', 'edited', 'produced']),
      rejectReason: z.string().optional(),
    }),
    response: IdeaRecordSchema,
  }),
} as const;
