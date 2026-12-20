import { spawn } from 'node:child_process';

export function parseFfmpegProgressLine(line: string): number | null {
  const m = line.trim().match(/^out_time_us=(\d+)$/);
  if (!m) return null;
  return Number(m[1]);
}

export async function runFfmpegRender(
  ffmpegPath: string,
  args: string[],
  totalDurationUs: number,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(ffmpegPath, args, { windowsHide: true });
    const errChunks: Buffer[] = [];

    const onAbort = () => {
      proc.kill('SIGTERM');
    };
    signal?.addEventListener('abort', onAbort, { once: true });

    proc.stdout.on('data', (chunk: Buffer) => {
      const lines = chunk.toString('utf8').split(/\r?\n/);
      for (const line of lines) {
        const us = parseFfmpegProgressLine(line);
        if (us !== null && totalDurationUs > 0) {
          const pct = Math.min(100, Math.max(0, Math.round((us / totalDurationUs) * 100)));
          onProgress?.(pct);
        }
      }
    });

    proc.stderr.on('data', (c: Buffer) => errChunks.push(c));
    proc.on('error', reject);
    proc.on('close', (code) => {
      signal?.removeEventListener('abort', onAbort);
      if (code !== 0) {
        reject(
          new Error(
            `FFmpeg exited with code ${code ?? -1}: ${Buffer.concat(errChunks).toString('utf8')}`,
          ),
        );
        return;
      }
      onProgress?.(100);
      resolve();
    });
  });
}
