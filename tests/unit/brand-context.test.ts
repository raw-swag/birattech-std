import { describe, expect, it } from 'vitest';
import { buildBrandContext } from '@main/features/brand/context';
import type { BrandFull } from '@shared/schemas/brand';

const sampleBrand: BrandFull = {
  profile: {
    id: 'default',
    companyName: 'Biratech',
    website: 'https://biratech.example',
    voice: 'Clear and practical',
    writingStyle: 'Short sentences',
    targetAudience: 'Founders',
    ctaPreferences: ['Book a call'],
    prohibitedClaims: ['Guaranteed #1 ranking'],
    prohibitedVisualStyles: [],
    updatedAt: 1000,
  },
  services: [{ id: 's1', brandId: 'default', name: 'Web Apps', description: '', sort: 0 }],
  personas: [],
  pillars: [{ id: 'p1', brandId: 'default', name: 'Engineering', description: '', shareTargetPct: null, sort: 0, archived: false }],
  facts: [
    {
      id: 'f-unapproved',
      brandId: 'default',
      statement: 'Secret unapproved claim',
      sourceNote: '',
      category: 'general',
      approved: false,
      approvedAt: null,
    },
    {
      id: 'f-approved-1',
      brandId: 'default',
      statement: 'Founded in India',
      sourceNote: 'Registry',
      category: 'company',
      approved: true,
      approvedAt: 1000,
    },
    {
      id: 'f-approved-2',
      brandId: 'default',
      statement: 'Builds custom software and automation systems for SMEs',
      sourceNote: 'Website',
      category: 'services',
      approved: true,
      approvedAt: 1000,
    },
  ],
};

describe('buildBrandContext', () => {
  it('excludes unapproved facts and includes approved facts', () => {
    const res = buildBrandContext(sampleBrand, { maxChars: 4000 });
    expect(res.text).toContain('Brand: Biratech');
    expect(res.text).toContain('Founded in India');
    expect(res.text).not.toContain('Secret unapproved claim');
    expect(res.includedFactIds).toEqual(['f-approved-1', 'f-approved-2']);
    expect(res.omitted).toBe(0);
  });

  it('respects maxChars budget and reports omitted facts', () => {
    const res = buildBrandContext(sampleBrand, { maxChars: 240 });
    expect(res.text.length).toBeLessThanOrEqual(240);
    expect(res.omitted).toBeGreaterThan(0);
  });
});
