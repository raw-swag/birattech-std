import { AppError } from '@shared/errors';
import type { BrandFull } from '@shared/schemas/brand';
import { AiProviderRegistry } from '../../ai/registry';
import type { LlmProvider } from '../../ai/types';
import type { Db } from '../../db/client';
import { buildBrandContext } from '../brand/context';
import { findUnverifiedClaims } from './guard';
import { buildStrategistUserPrompt, DEFAULT_STRATEGIST_SYSTEM_PROMPT } from './prompts';
import {
  StrategistPlanOutputSchema,
  type IdeaDraft,
  type StrategistPlanInput,
} from './schemas';

export function checkMinimumBrandData(brand: BrandFull): string[] {
  const missing: string[] = [];
  if (!brand.profile.voice.trim()) missing.push('voice');
  if (!brand.profile.targetAudience.trim()) missing.push('targetAudience');
  if (brand.services.length === 0 && brand.pillars.length === 0) {
    missing.push('services or content pillars');
  }
  return missing;
}

export class StrategistService {
  private readonly registry: AiProviderRegistry;

  constructor(private readonly db: Db) {
    this.registry = new AiProviderRegistry(db);
  }

  async plan(
    provider: LlmProvider,
    model: string,
    brand: BrandFull,
    input: StrategistPlanInput,
  ): Promise<{ ideas: IdeaDraft[]; generationId: string }> {
    const missing = checkMinimumBrandData(brand);
    if (missing.length > 0) {
      throw new AppError(
        'NEEDS_BRAND_DATA',
        `Cannot generate strategy without minimum brand data: missing ${missing.join(', ')}.`,
        'strategist',
        { missing },
      );
    }

    const ctx = buildBrandContext(brand, { maxChars: 3500 });
    const userPrompt = buildStrategistUserPrompt({
      brandContext: ctx.text,
      goal: input.goal,
      count: input.count ?? 3,
      ...(input.constraints ? { constraints: input.constraints } : {}),
    });

    const t0 = Date.now();
    const res = await provider.generateStructured({
      schema: StrategistPlanOutputSchema,
      system: DEFAULT_STRATEGIST_SYSTEM_PROMPT,
      user: userPrompt,
      params: { model, temperature: 0.5, maxTokens: 2048 },
    });
    const durationMs = Date.now() - t0;

    const approvedStatements = brand.facts.filter((f) => f.approved).map((f) => f.statement);
    const ideas: IdeaDraft[] = (res.value?.ideas ?? []).map((idea) => {
      const combined = [idea.title, idea.hook, idea.mainMessage, ...idea.scenes, idea.rationale].join(' ');
      const unverifiedClaims = findUnverifiedClaims(combined, approvedStatements);
      return { ...idea, unverifiedClaims };
    });

    const generationId = this.registry.recordGeneration({
      kind: 'strategist.plan',
      providerId: provider.id,
      modelName: model,
      promptTemplateKey: 'strategist.plan',
      promptVersion: 1,
      inputPayload: input,
      outputPayload: res.ok ? { ideas } : { raw: res.raw },
      valid: res.ok,
      ...(res.errorCode ? { validationErrors: res.errorCode } : {}),
      durationMs,
    });

    if (!res.ok) {
      throw new AppError('INTERNAL_ERROR', `Strategist generation failed: ${res.errorCode ?? 'unknown'}`, generationId);
    }

    return { ideas, generationId };
  }
}
