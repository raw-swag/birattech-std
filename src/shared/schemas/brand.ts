import { z } from 'zod';

const trimmedString = (max: number) => z.string().trim().max(max);

export const BrandProfileSchema = z.object({
  id: z.string().default('default'),
  companyName: z.string().trim().min(1).max(120).default('Biratech'),
  website: trimmedString(256).default(''),
  voice: trimmedString(1000).default(''),
  writingStyle: trimmedString(1000).default(''),
  targetAudience: trimmedString(1000).default(''),
  ctaPreferences: z.array(trimmedString(200)).default([]),
  prohibitedClaims: z.array(trimmedString(300)).default([]),
  prohibitedVisualStyles: z.array(trimmedString(300)).default([]),
  updatedAt: z.number().int(),
});

export const BrandServiceItemSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  name: z.string().trim().min(1).max(120),
  description: trimmedString(600).default(''),
  sort: z.number().int().default(0),
});

export const BrandPersonaSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  name: z.string().trim().min(1).max(120),
  description: trimmedString(600).default(''),
  pains: z.array(trimmedString(240)).default([]),
  goals: z.array(trimmedString(240)).default([]),
});

export const ContentPillarSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  name: z.string().trim().min(1).max(120),
  description: trimmedString(600).default(''),
  shareTargetPct: z.number().min(0).max(100).nullable().default(null),
  sort: z.number().int().default(0),
  archived: z.boolean().default(false),
});

export const BrandFactSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  statement: z.string().trim().min(1).max(500),
  sourceNote: trimmedString(300).default(''),
  category: trimmedString(80).default('general'),
  approved: z.boolean().default(false),
  approvedAt: z.number().int().nullable().default(null),
});

export const BrandFullSchema = z.object({
  profile: BrandProfileSchema,
  services: z.array(BrandServiceItemSchema),
  personas: z.array(BrandPersonaSchema),
  pillars: z.array(ContentPillarSchema),
  facts: z.array(BrandFactSchema),
});

export type BrandProfile = z.infer<typeof BrandProfileSchema>;
export type BrandServiceItem = z.infer<typeof BrandServiceItemSchema>;
export type BrandPersona = z.infer<typeof BrandPersonaSchema>;
export type ContentPillar = z.infer<typeof ContentPillarSchema>;
export type BrandFact = z.infer<typeof BrandFactSchema>;
export type BrandFull = z.infer<typeof BrandFullSchema>;
