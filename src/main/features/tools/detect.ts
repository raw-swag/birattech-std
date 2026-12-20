import { spawn } from 'child_process';
import type { ToolDetectResult } from '@shared/ipc/settings';

const MIN_FFMPEG_MAJOR = 5;

export function parseToolVersion(output: string): string | null {
  const match = output.match(/(?:ffmpeg|ffprobe)\s+version\s+([^\s]+)/i);
  if (!match?.[1]) return null;
  return match[1];
}

export function meetsMinimumVersion(version: string | null): boolean {
  if (!version) return false;
  const numeric = version.replace(/^n/i, '').match(/^(\d+)/);
  if (!numeric?.[1]) return false;
  return Number(numeric[1]) >= MIN_FFMPEG_MAJOR;
}

export function detectTool(
  tool: 'ffmpeg' | 'ffprobe',
  customPath?: string,
  timeoutMs = 5000,
): Promise<ToolDetectResult> {
  const target = customPath?.trim() || tool;

  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let settled = false;

    const child = spawn(target, ['-version'], {
      shell: false,
      windowsHide: true,
    });

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill();
        resolve({
          tool,
          found: false,
          path: target,
          version: null,
          meetsMinimum: false,
          error: `Timed out after ${timeoutMs}ms`,
        });
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        tool,
        found: false,
        path: target,
        version: null,
        meetsMinimum: false,
        error: err.message,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const combined = `${stdout}\n${stderr}`;
      const version = parseToolVersion(combined);
      if (code === 0 && version) {
        resolve({
          tool,
          found: true,
          path: target,
          version,
          meetsMinimum: meetsMinimumVersion(version),
        });
      } else {
        resolve({
          tool,
          found: false,
          path: target,
          version,
          meetsMinimum: false,
          error: `Exited with code ${String(code)}`,
        });
      }
    });
  });
}
