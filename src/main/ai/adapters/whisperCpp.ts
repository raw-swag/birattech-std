import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

export interface TranscriptWord {
  text: string;
  startMs: number;
  endMs: number;
}

export interface TranscriptSegment {
  text: string;
  startMs: number;
  endMs: number;
  words?: TranscriptWord[];
}

export interface TranscriptResult {
  language: string;
  segments: TranscriptSegment[];
}

export interface WhisperCppOptions {
  binaryPath: string;
  modelPath: string;
  language?: string;
}

export function parseWhisperJson(rawJson: string): TranscriptResult {
  const parsed = JSON.parse(rawJson) as {
    result?: { language?: string };
    transcription?: Array<{
      offsets?: { from?: number; to?: number };
      text?: string;
      tokens?: Array<{
        text?: string;
        offsets?: { from?: number; to?: number };
      }>;
    }>;
  };

  const language = parsed.result?.language ?? 'en';
  const segments: TranscriptSegment[] = (parsed.transcription ?? []).map((seg) => ({
    text: (seg.text ?? '').trim(),
    startMs: seg.offsets?.from ?? 0,
    endMs: seg.offsets?.to ?? 0,
    words: (seg.tokens ?? [])
      .filter((t) => (t.text ?? '').trim().length > 0)
      .map((t) => ({
        text: (t.text ?? '').trim(),
        startMs: t.offsets?.from ?? 0,
        endMs: t.offsets?.to ?? 0,
      })),
  }));

  return { language, segments };
}

export async function transcribeWithWhisperCpp(
  wavPath: string,
  options: WhisperCppOptions,
  signal?: AbortSignal,
): Promise<TranscriptResult> {
  if (!existsSync(options.binaryPath)) {
    throw new Error(`whisper.cpp binary not found: ${options.binaryPath}`);
  }
  if (!existsSync(options.modelPath)) {
    throw new Error(`whisper.cpp model not found: ${options.modelPath}`);
  }

  return new Promise((resolve, reject) => {
    const args = ['-m', options.modelPath, '-f', wavPath, '-oj', '-of', '-'];
    if (options.language) {
      args.push('-l', options.language);
    }

    const proc = spawn(options.binaryPath, args, { windowsHide: true });
    const chunks: Buffer[] = [];
    const errChunks: Buffer[] = [];

    const onAbort = () => {
      proc.kill('SIGTERM');
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    proc.stdout.on('data', (c: Buffer) => chunks.push(c));
    proc.stderr.on('data', (c: Buffer) => errChunks.push(c));
    proc.on('error', reject);
    proc.on('close', (code) => {
      signal?.removeEventListener('abort', onAbort);
      if (code !== 0) {
        reject(
          new Error(
            `whisper.cpp exited with code ${code ?? -1}: ${Buffer.concat(errChunks).toString('utf8')}`,
          ),
        );
        return;
      }
      try {
        resolve(parseWhisperJson(Buffer.concat(chunks).toString('utf8')));
      } catch (err) {
        reject(err);
      }
    });
  });
}
