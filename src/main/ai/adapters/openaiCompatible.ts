import type { z } from 'zod';
import { generateStructuredWithRepair } from '../structured';
import type { LlmGenerateParams, LlmProvider, ProviderHealth, StructuredResult } from '../types';

export class OpenAiCompatibleAdapter implements LlmProvider {
  constructor(
    public readonly id: string,
    private readonly baseUrl = 'http://localhost:8080',
    private readonly timeoutMs = 30000,
  ) {}

  async listModels(): Promise<string[]> {
    const res = await fetch(`${this.baseUrl}/v1/models`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      throw new Error(`OpenAI-compatible /v1/models failed with status ${res.status}`);
    }
    const data = (await res.json()) as { data?: Array<{ id?: string }> };
    return (data.data ?? []).map((m) => m.id ?? '').filter(Boolean);
  }

  async checkHealth(): Promise<ProviderHealth> {
    const checkedAt = Date.now();
    try {
      const models = await this.listModels();
      return {
        ok: true,
        checkedAt,
        message: `Connected (${models.length} model(s) available)`,
      };
    } catch (err) {
      return {
        ok: false,
        checkedAt,
        message: err instanceof Error ? err.message : 'Server unreachable',
      };
    }
  }

  async generateStructured<T>(req: {
    schema: z.ZodType<T>;
    system: string;
    user: string;
    params: LlmGenerateParams;
    signal?: AbortSignal;
  }): Promise<StructuredResult<T>> {
    return generateStructuredWithRepair({
      complete: async (system, user, signal) => {
        const res = await fetch(`${this.baseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: req.params.model,
            temperature: req.params.temperature ?? 0.7,
            max_tokens: req.params.maxTokens ?? 1024,
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
          signal: signal ?? AbortSignal.timeout(this.timeoutMs),
        });
        if (!res.ok) {
          throw new Error(`OpenAI-compatible /v1/chat/completions failed with status ${res.status}`);
        }
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        return data.choices?.[0]?.message?.content ?? '';
      },
      schema: req.schema,
      system: req.system,
      user: req.user,
      ...(req.signal ? { signal: req.signal } : {}),
    });
  }
}
