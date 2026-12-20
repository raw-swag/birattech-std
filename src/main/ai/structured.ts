import type { z } from 'zod';
import type { StructuredAttempt, StructuredResult } from './types';

export function extractJsonFromText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }

  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  const start =
    firstBrace === -1
      ? firstBracket
      : firstBracket === -1
        ? firstBrace
        : Math.min(firstBrace, firstBracket);

  if (start === -1) return trimmed;

  const isArray = trimmed[start] === '[';
  const end = trimmed.lastIndexOf(isArray ? ']' : '}');
  if (end <= start) return trimmed.slice(start);
  return trimmed.slice(start, end + 1);
}

export async function generateStructuredWithRepair<T>(opts: {
  complete: (system: string, user: string, signal?: AbortSignal) => Promise<string>;
  schema: z.ZodType<T>;
  system: string;
  user: string;
  maxAttempts?: number;
  signal?: AbortSignal;
}): Promise<StructuredResult<T>> {
  const maxAttempts = Math.max(1, opts.maxAttempts ?? 3);
  const attempts: StructuredAttempt[] = [];
  let currentUser = opts.user;
  let lastRaw = '';

  for (let i = 1; i <= maxAttempts; i++) {
    if (opts.signal?.aborted) {
      return { ok: false, raw: lastRaw, attempts, errorCode: 'CANCELLED' };
    }

    lastRaw = await opts.complete(opts.system, currentUser, opts.signal);
    const jsonText = extractJsonFromText(lastRaw);

    try {
      const parsedJson = JSON.parse(jsonText) as unknown;
      const validated = opts.schema.safeParse(parsedJson);
      if (validated.success) {
        attempts.push({ attempt: i, raw: lastRaw, valid: true });
        return { ok: true, value: validated.data, raw: lastRaw, attempts };
      }

      const errMsg = validated.error.issues.map((iss) => `${iss.path.join('.')}: ${iss.message}`).join('; ');
      attempts.push({ attempt: i, raw: lastRaw, valid: false, error: errMsg });
      currentUser = `${opts.user}\n\nYour previous JSON failed schema validation: ${errMsg}. Return ONLY valid JSON.`;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Invalid JSON';
      attempts.push({ attempt: i, raw: lastRaw, valid: false, error: errMsg });
      currentUser = `${opts.user}\n\nYour previous response was not valid JSON (${errMsg}). Return ONLY valid JSON.`;
    }
  }

  return { ok: false, raw: lastRaw, attempts, errorCode: 'INVALID_OUTPUT' };
}
