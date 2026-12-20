import { createServer } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { InstagramGraphClient } from '@main/features/instagram/graphClient';

let server: ReturnType<typeof createServer>;
let baseUrl = '';

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/ig-1/media' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'container-1' }));
      return;
    }
    if (req.url?.startsWith('/container-1')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status_code: 'FINISHED' }));
      return;
    }
    if (req.url === '/ig-1/media_publish' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 'media-99' }));
      return;
    }
    if (req.url?.startsWith('/media-99/insights')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          data: [
            { name: 'plays', values: [{ value: 1200 }] },
            { name: 'likes', values: [{ value: 85 }] },
            { name: 'comments', values: [{ value: 12 }] },
            { name: 'shares', values: [{ value: 9 }] },
            { name: 'saved', values: [{ value: 24 }] },
          ],
        }),
      );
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

describe('InstagramGraphClient', () => {
  it('creates container, checks status, publishes Reel, and fetches insights', async () => {
    const client = new InstagramGraphClient('test-token', baseUrl);
    const container = await client.createReelsContainer({
      igUserId: 'ig-1',
      videoUrl: 'https://example.com/reel.mp4',
      caption: 'Hello Reels',
    });
    expect(container.id).toBe('container-1');

    const status = await client.getContainerStatus(container.id);
    expect(status.status_code).toBe('FINISHED');

    const published = await client.publishContainer('ig-1', container.id);
    expect(published.id).toBe('media-99');

    const insights = await client.getMediaInsights(published.id);
    expect(insights).toEqual({
      plays: 1200,
      likes: 85,
      comments: 12,
      shares: 9,
      saved: 24,
    });
  });
});
