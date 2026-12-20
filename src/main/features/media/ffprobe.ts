import { spawn } from 'child_process';
import { z } from 'zod';
import { MediaMetadataSchema, type MediaMetadata } from '@shared/schemas/media-metadata';

const FfprobeOutputSchema = z.object({
  format: z
    .object({
      duration: z.string().optional(),
    })
    .optional(),
  streams: z
    .array(
      z.object({
        codec_type: z.string().optional(),
        codec_name: z.string().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
        r_frame_rate: z.string().optional(),
      }),
    )
    .default([]),
});

function parseFps(rate?: string): number | null {
  if (!rate) return null;
  const [numStr, denStr] = rate.split('/');
  const num = Number(numStr);
  const den = Number(denStr ?? '1');
  if (!Number.isFinite(num) || !Number.isFinite(den) || den <= 0) return null;
  return Number((num / den).toFixed(3));
}

export function probeMediaFile(
  filePath: string,
  ffprobePath = 'ffprobe',
  timeoutMs = 8000,
): Promise<MediaMetadata | null> {
  return new Promise((resolve) => {
    let stdout = '';
    let settled = false;

    const child = spawn(
      ffprobePath,
      ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', filePath],
      { shell: false, windowsHide: true },
    );

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        resolve(null);
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    child.on('error', () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(null);
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        resolve(null);
        return;
      }
      try {
        const parsed = FfprobeOutputSchema.parse(JSON.parse(stdout));
        const videoStream = parsed.streams.find((s) => s.codec_type === 'video');
        const audioStream = parsed.streams.find((s) => s.codec_type === 'audio');
        const durationSec = parsed.format?.duration ? Number(parsed.format.duration) : NaN;

        resolve(
          MediaMetadataSchema.parse({
            width: videoStream?.width ?? null,
            height: videoStream?.height ?? null,
            durationMs: Number.isFinite(durationSec) ? Math.round(durationSec * 1000) : null,
            fps: parseFps(videoStream?.r_frame_rate),
            codec: videoStream?.codec_name ?? audioStream?.codec_name ?? null,
            hasAudio: audioStream !== undefined,
          }),
        );
      } catch {
        resolve(null);
      }
    });
  });
}
