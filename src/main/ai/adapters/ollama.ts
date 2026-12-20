import type { z } from 'zod';
import { generateStructuredWithRepair } from '../structured';
import type { LlmGenerateParams, LlmProvider, ProviderHealth, StructuredResult } from '../types';

export function isLoopbackUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(u.hostname);
  } catch {
    return false;
  }
}

export class OllamaAdapter implements LlmProvider {
  constructor(
    public readonly id: string,
    private readonly baseUrl = 'http://localhost:11434',
    private readonly timeoutMs = 30000,
  ) {}

  async listModels(): Promise<string[]> {
    const res = await fetch(`${this.baseUrl}/api/tags`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) {
      throw new Error(`Ollama /api/tags failed with status ${res.status}`);
    }
    const data = (await res.json()) as { models?: Array<{ name?: string }> };
    return (data.models ?? []).map((m) => m.name ?? '').filter(Boolean);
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
        message: err instanceof Error ? err.message : 'Ollama unreachable',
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
        const res = await fetch(`${this.baseUrl}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: req.params.model,
            stream: false,
            format: 'json',
            options: {
              ...(req.params.temperature !== undefined
                ? { temperature: req.params.temperature }
                : {}),
              ...(req.params.maxTokens !== undefined ? { num_predict: req.params.maxTokens } : {}),
            },
            messages: [
              { role: 'system', content: system },
              { role: 'user', content: user },
            ],
          }),
          signal: signal ?? AbortSignal.timeout(this.timeoutMs),
        });
        if (!res.ok) {
          throw new Error(`Ollama /api/chat failed with status ${res.status}`);
        }
        const data = (await res.json()) as { message?: { content?: string } };
        return data.message?.content ?? '';
      },
      schema: req.schema,
      system: req.system,
      user: req.user,
      ...(req.signal ? { signal: req.signal } : {}),
    });
  }
}
