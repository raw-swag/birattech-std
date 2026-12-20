import { createServer } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  ComfyUiAdapter,
  substituteWorkflowSlots,
  type WorkflowTemplate,
} from '@main/ai/adapters/comfyui';

let server: ReturnType<typeof createServer>;
let baseUrl = '';

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/system_stats') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ system: { os: 'win32' } }));
      return;
    }
    if (req.url === '/prompt' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ prompt_id: 'mock-prompt-123' }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe('ComfyUI adapter & slot substitution', () => {
  it('substitutes workflow slots safely and communicates with mock ComfyUI', async () => {
    const template: WorkflowTemplate = {
      id: 'wf-1',
      apiJson: {
        '3': { class_type: 'KSampler', inputs: { seed: 1 } },
        '6': { class_type: 'CLIPTextEncode', inputs: { text: 'default' } },
      },
      slots: [
        { nodeId: '3', input: 'seed', type: 'number' },
        { nodeId: '6', input: 'text', type: 'text' },
      ],
    };

    const substituted = substituteWorkflowSlots(template, {
      '3.seed': 999,
      '6.text': 'cyberpunk studio "quote"',
    });

    expect(substituted['3']?.inputs?.seed).toBe(999);
    expect(substituted['6']?.inputs?.text).toBe('cyberpunk studio "quote"');

    const adapter = new ComfyUiAdapter(baseUrl);
    expect(await adapter.checkHealth()).toBe(true);
    const queued = await adapter.queuePrompt(substituted);
    expect(queued.prompt_id).toBe('mock-prompt-123');
  });
});
