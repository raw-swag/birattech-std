import { describe, expect, it } from 'vitest';
import { scoreIdea } from '@main/features/strategy/scoring';
import type { IdeaDraft } from '@main/features/strategy/schemas';

const baseIdea: IdeaDraft = {
  title: 'Local-first Automation',
  objective: 'Awareness',
  audience: 'Founders',
  pillar: 'Engineering',
  hook: 'Stop paying for cloud SaaS tools you can run locally',
  mainMessage: 'Run your workflow locally.',
  durationSec: 30,
  scenes: ['Hook', 'Demo', 'CTA'],
  cta: 'DM us',
  productionRequirements: ['Screen recording'],
  rationale: 'High relevance',
  evidence: ['Approved fact 1'],
  unverifiedClaims: [],
};

describe('scoreIdea', () => {
  it('computes explainable weighted score and penalizes duplicate titles', () => {
    const fresh = scoreIdea(baseIdea, []);
    const dup = scoreIdea(baseIdea, ['Local-first Automation']);

    expect(fresh.priorityScore).toBeGreaterThan(dup.priorityScore);
    expect(fresh.breakdown.variety).toBe(4.5);
    expect(dup.breakdown.variety).toBe(1);
    expect(fresh.breakdown.evidenceSupport).toBe(5);
  });

  it('penalizes unverified claims in evidenceSupport', () => {
    const withClaims = scoreIdea({ ...baseIdea, unverifiedClaims: ['99% faster'] }, []);
    expect(withClaims.breakdown.evidenceSupport).toBe(1);
  });
});
