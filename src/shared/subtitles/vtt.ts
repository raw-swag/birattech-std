import type { SubtitleCue } from './model';
import { parseSrt, serializeSrt } from './srt';

export function parseVtt(input: string, fps = 30): SubtitleCue[] {
  const trimmed = input.trim();
  if (!trimmed.startsWith('WEBVTT')) {
    throw new Error('Invalid VTT: missing WEBVTT header');
  }
  const body = trimmed.replace(/^WEBVTT[^\r\n]*(\r?\n)+/, '');
  if (!body.trim()) return [];
  return parseSrt(body, fps);
}

export function serializeVtt(cues: SubtitleCue[], fps = 30): string {
  const body = serializeSrt(cues, fps).replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  return body ? `WEBVTT\n\n${body}` : 'WEBVTT\n';
}
