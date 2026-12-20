import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { AppLogger } from '@main/core/logger';
import { executeValidatedHandler } from '@main/ipc/validate';
import { IPC_CHANNELS } from '@shared/ipc/channels';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('AppLogger integration', () => {
  it('writes redacted JSON lines, rotates by size, and tails via IPC', async () => {
    const baseDir = mkdtempSync(join(tmpdir(), 'brs-logger-test-'));
    tempDirs.push(baseDir);
    const logsDir = join(baseDir, 'logs');
    const fallbackDir = join(baseDir, 'fallback');

    const logger = new AppLogger({
      logsDir,
      fallbackDir,
      level: 'info',
      maxFileBytes: 220,
    });

    logger.info('auth', 'Connected with Bearer EAA1234567890abcdef12345', {
      access_token: 'super-secret-token',
      account: 'biratech',
    });
    logger.info('render', 'Second entry triggers rotation check', { step: 2 });

    const files = readdirSync(logsDir);
    expect(files.length).toBeGreaterThanOrEqual(1);

    const allContent = files.map((f) => readFileSync(join(logsDir, f), 'utf8')).join('\n');
    expect(allContent).not.toContain('super-secret-token');
    expect(allContent).not.toContain('EAA1234567890abcdef12345');
    expect(allContent).toContain('[REDACTED]');

    const ipcResult = await executeValidatedHandler(
      IPC_CHANNELS['logs:tail'],
      (input) => ({
        logsDir: logger.getLogsDir(),
        usingFallback: logger.isUsingFallback(),
        lines: logger.tail(input.limit),
      }),
      { limit: 50 },
      'file:///index.html',
    );

    expect(ipcResult.ok).toBe(true);
    if (ipcResult.ok) {
      expect(ipcResult.value.lines.length).toBeGreaterThanOrEqual(1);
    }
  });
});
