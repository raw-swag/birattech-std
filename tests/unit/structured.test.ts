import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { extractJsonFromText } from '@main/ai/structured';
import { FakeLlmProvider } from '@main/ai/testing/fakeProvider';

const IdeaSchema = z.object({
  title: z.string().min(1),
  score: z.number().int().min(1).max(10),
});

describe('structured output & FakeLlmProvider', () => {
  it('extracts JSON from markdown code fences and noisy text', () => {
    expect(extractJsonFromText('Here is the JSON:\n```json\n{"a": 1}\n```\nDone.')).toBe('{"a": 1}');
    expect(extractJsonFromText('Prefix [1, 2, 3] suffix')).toBe('[1, 2, 3]');
  });

  it('repairs invalid output on retry using FakeLlmProvider', async () => {
    const provider = new FakeLlmProvider([
      'not json at all',
      '{"title": "Missing score"}',
      '{"title": "Great Hook", "score": 9}',
    ]);

    const res = await provider.generateStructured({
      schema: IdeaSchema,
      system: 'Return JSON',
      user: 'Generate idea',
      params: { model: 'fake-model-v1' },
    });

    expect(res.ok).toBe(true);
    expect(res.value).toEqual({ title: 'Great Hook', score: 9 });
    expect(res.attempts.length).toBe(3);
  });

  it('returns INVALID_OUTPUT after maxAttempts', async () => {
    const provider = new FakeLlmProvider(['bad1', 'bad2', 'bad3']);
    const res = await provider.generateStructured({
      schema: IdeaSchema,
      system: 'Return JSON',
      user: 'Generate idea',
      params: { model: 'fake-model-v1' },
    });

    expect(res.ok).toBe(false);
    expect(res.errorCode).toBe('INVALID_OUTPUT');
    expect(res.attempts.length).toBe(3);
  });
});
