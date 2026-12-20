import { createServer, type Server } from 'http';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { isLoopbackUrl, OllamaAdapter } from '@main/ai/adapters/ollama';
import { OpenAiCompatibleAdapter } from '@main/ai/adapters/openaiCompatible';

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.map(
      (s) =>
        new Promise<void>((resolve) => {
          s.close(() => resolve());
        }),
    ),
  );
  servers.length = 0;
});

async function startMockServer(
  handler: (url: string, body: string) => { status: number; json: unknown },
): Promise<string> {
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const out = handler(req.url ?? '/', body);
      res.writeHead(out.status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out.json));
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Failed to bind mock server');
  return `http://127.0.0.1:${addr.port}`;
}

describe('Local LLM adapters (mock HTTP)', () => {
  it('verifies loopback URL check', () => {
    expect(isLoopbackUrl('http://localhost:11434')).toBe(true);
    expect(isLoopbackUrl('http://127.0.0.1:8080')).toBe(true);
    expect(isLoopbackUrl('https://api.example.com')).toBe(false);
  });

  it('OllamaAdapter lists models, checks health, and repairs malformed JSON', async () => {
    let chatCalls = 0;
    const baseUrl = await startMockServer((url) => {
      if (url === '/api/tags') {
        return { status: 200, json: { models: [{ name: 'llama3.2:latest' }] } };
      }
      if (url === '/api/chat') {
        chatCalls += 1;
        return {
          status: 200,
          json: {
            message: {
              content: chatCalls === 1 ? 'not-json' : '{"ok": true, "greeting": "Hi Biratech"}',
            },
          },
        };
      }
      return { status: 404, json: {} };
    });

    const adapter = new OllamaAdapter('ollama-1', baseUrl);
    const health = await adapter.checkHealth();
    expect(health.ok).toBe(true);
    expect(await adapter.listModels()).toEqual(['llama3.2:latest']);

    const res = await adapter.generateStructured({
      schema: z.object({ ok: z.boolean(), greeting: z.string() }),
      system: 'JSON',
      user: 'Hi',
      params: { model: 'llama3.2:latest' },
    });
    expect(res.ok).toBe(true);
    expect(res.value).toEqual({ ok: true, greeting: 'Hi Biratech' });
    expect(res.attempts.length).toBe(2);
  });

  it('OpenAiCompatibleAdapter lists models and generates structured output', async () => {
    const baseUrl = await startMockServer((url) => {
      if (url === '/v1/models') {
        return { status: 200, json: { data: [{ id: 'qwen2.5-7b' }] } };
      }
      if (url === '/v1/chat/completions') {
        return {
          status: 200,
          json: { choices: [{ message: { content: '{"ok": true, "greeting": "Ready"}' } }] },
        };
      }
      return { status: 404, json: {} };
    });

    const adapter = new OpenAiCompatibleAdapter('llamacpp-1', baseUrl);
    expect(await adapter.listModels()).toEqual(['qwen2.5-7b']);
    const res = await adapter.generateStructured({
      schema: z.object({ ok: z.boolean(), greeting: z.string() }),
      system: 'JSON',
      user: 'Hi',
      params: { model: 'qwen2.5-7b' },
    });
    expect(res.ok).toBe(true);
    expect(res.value?.greeting).toBe('Ready');
  });
});
