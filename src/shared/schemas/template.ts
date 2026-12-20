import { z } from 'zod';
import { TRACK_KINDS } from '../timeline/model';

export const TEMPLATE_CATEGORIES = [
  'hook-problem-solution',
  'product-showcase',
  'tutorial-steps',
  'before-after',
  'listicle',
  'testimonial',
  'behind-the-scenes',
  'announcement',
  'comparison',
  'story-recap',
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export const TemplateSlotSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['text', 'media', 'logo', 'color', 'audio']),
  label: z.string().min(1),
  required: z.boolean().default(true),
  minDurationFrames: z.number().int().positive().optional(),
  maxDurationFrames: z.number().int().positive().optional(),
  colorRole: z.enum(['primary', 'secondary', 'accent', 'neutral', 'background', 'text']).optional(),
  fontRole: z.enum(['heading', 'body', 'caption', 'accent']).optional(),
});

export type TemplateSlot = z.infer<typeof TemplateSlotSchema>;

export const TemplateClipSkeletonSchema = z.object({
  id: z.string().min(1),
  slotId: z.string().optional(),
  startFrame: z.number().int().nonnegative(),
  durationFrames: z.number().int().positive(),
  defaultText: z.string().optional(),
  colorRole: z.enum(['primary', 'secondary', 'accent', 'neutral', 'background', 'text']).optional(),
  fontRole: z.enum(['heading', 'body', 'caption', 'accent']).optional(),
  fontSize: z.number().positive().default(56),
});

export const TemplateTrackSkeletonSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(TRACK_KINDS),
  name: z.string().min(1),
  clips: z.array(TemplateClipSkeletonSchema),
});

export const TemplateVariantSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  fps: z.number().int().positive().default(30),
  durationScale: z.number().positive().default(1),
});

export const TemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(TEMPLATE_CATEGORIES),
  description: z.string().default(''),
  fps: z.number().int().positive().default(30),
  slots: z.array(TemplateSlotSchema),
  tracks: z.array(TemplateTrackSkeletonSchema),
  variants: z.array(TemplateVariantSchema).default([]),
});

export type TemplateDefinition = z.infer<typeof TemplateSchema>;
