const CLAIM_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'percentage', regex: /\b\d+(?:\.\d+)?%/g },
  { label: 'numeric_stat', regex: /\b\d{2,}\+?\s+(?:clients|customers|projects|years|users|brands|downloads)\b/gi },
  { label: 'ranking_superlative', regex: /(?:#1|number\s+one|best\s+in\s+the\s+world|guaranteed|100%\s+proven)/gi },
  { label: 'award_testimonial', regex: /\b(?:award[- ]winning|won\s+an?\s+award|testimonial|rated\s+\d(?:\.\d)?\/5)\b/gi },
];

export function findUnverifiedClaims(text: string, approvedFacts: string[]): string[] {
  const normalizedFacts = approvedFacts.map((f) => f.toLowerCase());
  const flagged = new Set<string>();

  for (const { regex } of CLAIM_PATTERNS) {
    const matches = text.match(regex) ?? [];
    for (const m of matches) {
      const lower = m.toLowerCase();
      const isTraceable = normalizedFacts.some((fact) => fact.includes(lower));
      if (!isTraceable) {
        flagged.add(m);
      }
    }
  }

  return Array.from(flagged);
}
