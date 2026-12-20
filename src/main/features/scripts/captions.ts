import { z } from 'zod';
import type { BrandFull } from '@shared/schemas/brand';
import type { LlmProvider } from '../../ai/types';
import { findUnverifiedClaims } from '../strategy/guard';

// Unverified Instagram limits until Phase 7.0 Meta API verification
export const DEFAULT_CAPTION_MAX_CHARS = 2200;
export const DEFAULT_HASHTAG_MAX_COUNT = 30;

export const CaptionVariantSchema = z.object({
  text: z.string().min(1),
  hashtags: z.array(z.string()).default([]),
  tone: z.string().default('professional'),
  warnings: z.array(z.string()).default([]),
});

export const CaptionGenerationOutputSchema = z.object({
  variants: z.array(CaptionVariantSchema).min(1),
});

export type CaptionVariant = z.infer<typeof CaptionVariantSchema>;

export function checkCaptionCompliance(
  text: string,
  hashtags: string[],
  opts: {
    prohibitedClaims?: string[];
    approvedFacts?: string[];
    maxCaptionChars?: number;
    maxHashtags?: number;
  } = {},
): string[] {
  const warnings: string[] = [];
  const maxChars = opts.maxCaptionChars ?? DEFAULT_CAPTION_MAX_CHARS;
  const maxTags = opts.maxHashtags ?? DEFAULT_HASHTAG_MAX_COUNT;

  if (text.length > maxChars) {
    warnings.push(`Caption exceeds ${maxChars} characters (${text.length}).`);
  }

  if (hashtags.length > maxTags) {
    warnings.push(`Hashtag count (${hashtags.length}) exceeds limit of ${maxTags}.`);
  }

  const lowerText = text.toLowerCase();
  for (const claim of opts.prohibitedClaims ?? []) {
    if (claim.trim() && lowerText.includes(claim.trim().toLowerCase())) {
      warnings.push(`Contains prohibited claim: "${claim}"`);
    }
  }

  const unverified = findUnverifiedClaims(text, opts.approvedFacts ?? []);
  for (const u of unverified) {
    warnings.push(`Unverified claim/stat: "${u}"`);
  }

  return warnings;
}

export async function generateCaptionVariants(
  provider: LlmProvider,
  model: string,
  brand: BrandFull,
  scriptSummary: string,
): Promise<CaptionVariant[]> {
  const res = await provider.generateStructured({
    schema: CaptionGenerationOutputSchema,
    system: 'Generate Instagram Reel caption variants and hashtags as JSON. Do not invent facts.',
    user: `Brand: ${brand.profile.companyName}\nVoice: ${brand.profile.voice}\nScript: ${scriptSummary}`,
    params: { model, temperature: 0.6, maxTokens: 1024 },
  });

  if (!res.ok || !res.value) {
    throw new Error(`Caption generation failed: ${res.errorCode ?? 'INVALID_OUTPUT'}`);
  }

  const approvedFacts = brand.facts.filter((f) => f.approved).map((f) => f.statement);
  return res.value.variants.map((v) => ({
    ...v,
    warnings: checkCaptionCompliance(v.text, v.hashtags, {
      prohibitedClaims: brand.profile.prohibitedClaims,
      approvedFacts,
    }),
  }));
}
