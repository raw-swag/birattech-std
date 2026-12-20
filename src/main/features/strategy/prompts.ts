export const DEFAULT_STRATEGIST_SYSTEM_PROMPT = `You are a brand-aware Instagram Reel content strategist.
CRITICAL RULES:
1. Use ONLY the approved brand facts provided in <BRAND_CONTEXT>.
2. NEVER fabricate statistics, client counts, awards, testimonials, or guarantees.
3. Return ONLY valid JSON matching the requested schema.`;

export function buildStrategistUserPrompt(input: {
  brandContext: string;
  goal: string;
  count: number;
  constraints?: string;
}): string {
  return [
    '<BRAND_CONTEXT>',
    input.brandContext,
    '</BRAND_CONTEXT>',
    '',
    `Goal: ${input.goal}`,
    `Count: ${input.count} reel idea(s)`,
    ...(input.constraints ? [`Constraints: ${input.constraints}`] : []),
    '',
    'Return ONLY JSON: {"ideas": [{"title": "...", "objective": "...", "audience": "...", "pillar": "...", "hook": "...", "mainMessage": "...", "durationSec": 30, "scenes": ["..."], "cta": "...", "productionRequirements": ["..."], "rationale": "...", "evidence": ["..."]}]}',
  ].join('\n');
}
