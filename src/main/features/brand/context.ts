import type { BrandFull } from '@shared/schemas/brand';

export interface BrandContextResult {
  text: string;
  includedFactIds: string[];
  omitted: number;
}

export function buildBrandContext(
  brand: BrandFull,
  options: { maxChars: number } = { maxChars: 4000 },
): BrandContextResult {
  const maxChars = Math.max(200, options.maxChars);
  const lines: string[] = [
    `Brand: ${brand.profile.companyName}`,
    ...(brand.profile.website ? [`Website: ${brand.profile.website}`] : []),
    ...(brand.profile.voice ? [`Voice: ${brand.profile.voice}`] : []),
    ...(brand.profile.writingStyle ? [`Writing Style: ${brand.profile.writingStyle}`] : []),
    ...(brand.profile.targetAudience ? [`Target Audience: ${brand.profile.targetAudience}`] : []),
  ];

  if (brand.services.length > 0) {
    lines.push(
      `Services: ${brand.services.map((s) => `${s.name}${s.description ? ` (${s.description})` : ''}`).join('; ')}`,
    );
  }

  const activePillars = brand.pillars.filter((p) => !p.archived);
  if (activePillars.length > 0) {
    lines.push(`Content Pillars: ${activePillars.map((p) => p.name).join(', ')}`);
  }

  if (brand.profile.prohibitedClaims.length > 0) {
    lines.push(`Prohibited Claims: ${brand.profile.prohibitedClaims.join('; ')}`);
  }

  const approvedFacts = brand.facts
    .filter((f) => f.approved)
    .sort((a, b) => a.category.localeCompare(b.category) || a.id.localeCompare(b.id));

  const includedFactIds: string[] = [];
  let omitted = 0;
  let current = lines.join('\n');

  if (approvedFacts.length > 0) {
    const header = '\nApproved Facts:';
    if (current.length + header.length <= maxChars) {
      current += header;
      for (const fact of approvedFacts) {
        const line = `\n- [${fact.category}] ${fact.statement}`;
        if (current.length + line.length <= maxChars) {
          current += line;
          includedFactIds.push(fact.id);
        } else {
          omitted += 1;
        }
      }
    } else {
      omitted = approvedFacts.length;
    }
  }

  if (omitted > 0) {
    const note = `\n(${omitted} approved fact(s) omitted due to character budget)`;
    if (current.length + note.length <= maxChars) {
      current += note;
    }
  }

  return {
    text: current.slice(0, maxChars),
    includedFactIds,
    omitted,
  };
}
