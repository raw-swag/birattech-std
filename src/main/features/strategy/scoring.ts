import type { IdeaDraft } from './schemas';

export interface ScoreWeights {
  brandFit: number;
  audienceRelevance: number;
  hookStrength: number;
  productionFeasibility: number;
  variety: number;
  evidenceSupport: number;
}

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  brandFit: 0.2,
  audienceRelevance: 0.2,
  hookStrength: 0.2,
  productionFeasibility: 0.15,
  variety: 0.15,
  evidenceSupport: 0.1,
};

export interface ScoreBreakdown {
  brandFit: number;
  audienceRelevance: number;
  hookStrength: number;
  productionFeasibility: number;
  variety: number;
  evidenceSupport: number;
}

export function scoreIdea(
  idea: IdeaDraft,
  recentTitles: string[] = [],
  weights: ScoreWeights = DEFAULT_SCORE_WEIGHTS,
): { priorityScore: number; breakdown: ScoreBreakdown } {
  const brandFit = idea.pillar.trim().length > 0 ? 4 : 2;
  const audienceRelevance = idea.audience.trim().length > 0 ? 4 : 2;
  const hookLen = idea.hook.trim().length;
  const hookStrength = hookLen >= 12 && hookLen <= 90 ? 4.5 : 3;
  const reqCount = idea.productionRequirements.length;
  const productionFeasibility = reqCount <= 2 ? 5 : reqCount <= 4 ? 3.5 : 2;

  const lowerTitle = idea.title.toLowerCase();
  const isDuplicateTopic = recentTitles.some((t) => t.toLowerCase() === lowerTitle);
  const variety = isDuplicateTopic ? 1 : 4.5;

  const evidenceSupport = idea.unverifiedClaims.length > 0 ? 1 : idea.evidence.length > 0 ? 5 : 3;

  const breakdown: ScoreBreakdown = {
    brandFit,
    audienceRelevance,
    hookStrength,
    productionFeasibility,
    variety,
    evidenceSupport,
  };

  const priorityScore = Number(
    (
      breakdown.brandFit * weights.brandFit +
      breakdown.audienceRelevance * weights.audienceRelevance +
      breakdown.hookStrength * weights.hookStrength +
      breakdown.productionFeasibility * weights.productionFeasibility +
      breakdown.variety * weights.variety +
      breakdown.evidenceSupport * weights.evidenceSupport
    ).toFixed(2),
  );

  return { priorityScore, breakdown };
}
