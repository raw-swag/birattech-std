import { createReadStream, existsSync, statSync } from 'fs';
import { Readable } from 'stream';
import type { Db } from '../db/client';

export function resolveMediaResponse(
  db: Db,
  requestUrl: string,
  rangeHeader?: string | null,
): Response {
  let assetId = '';
  try {
    const parsed = new URL(requestUrl);
    if (parsed.hostname !== 'asset') {
      return new Response('Forbidden', { status: 403 });
    }
    assetId = parsed.pathname.replace(/^\/+/, '');
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  if (!assetId || assetId.includes('..') || assetId.includes('/') || assetId.includes('\\')) {
    return new Response('Forbidden', { status: 403 });
  }

  const row = db
    .prepare('SELECT stored_path, mime FROM assets WHERE id = ? AND deleted_at IS NULL')
    .get(assetId) as { stored_path: string; mime: string } | undefined;

  if (!row || !existsSync(row.stored_path)) {
    return new Response('Not Found', { status: 404 });
  }

  const stat = statSync(row.stored_path);
  const total = stat.size;

  if (rangeHeader) {
    const match = rangeHeader.match(/^bytes=(\d+)-(\d*)$/);
    if (!match?.[1]) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      });
    }
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
    if (start >= total || start > end) {
      return new Response('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      });
    }

    const stream = createReadStream(row.stored_path, { start, end });
    const webStream = Readable.toWeb(stream) as ReadableStream;
    return new Response(webStream, {
      status: 206,
      headers: {
        'Content-Type': row.mime,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end - start + 1),
      },
    });
  }

  const stream = createReadStream(row.stored_path);
  const webStream = Readable.toWeb(stream) as ReadableStream;
  return new Response(webStream, {
    status: 200,
    headers: {
      'Content-Type': row.mime,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(total),
    },
  });
}
