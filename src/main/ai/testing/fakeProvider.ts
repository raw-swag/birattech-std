import type { z } from 'zod';
import { generateStructuredWithRepair } from '../structured';
import type { LlmProvider, ProviderHealth, StructuredResult } from '../types';

export class FakeLlmProvider implements LlmProvider {
  readonly id = 'fake-llm';
  private callIndex = 0;

  constructor(private readonly responses: string[]) {}

  async listModels(): Promise<string[]> {
    return ['fake-model-v1'];
  }

  async checkHealth(): Promise<ProviderHealth> {
    return { ok: true, checkedAt: Date.now(), message: 'Fake provider ready' };
  }

  async generateStructured<T>(req: {
    schema: z.ZodType<T>;
    system: string;
    user: string;
    params: { model: string };
    signal?: AbortSignal;
  }): Promise<StructuredResult<T>> {
    return generateStructuredWithRepair({
      complete: async () => {
        const resp = this.responses[this.callIndex] ?? this.responses[this.responses.length - 1] ?? '{}';
        this.callIndex += 1;
        return resp;
      },
      schema: req.schema,
      system: req.system,
      user: req.user,
      ...(req.signal ? { signal: req.signal } : {}),
    });
  }
}
