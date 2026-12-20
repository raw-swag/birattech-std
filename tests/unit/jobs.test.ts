import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { JobRunner } from '@main/core/jobs/runner';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('JobRunner', () => {
  it('runs jobs with concurrency, supports cancellation, and marks running jobs interrupted on startup', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-jobs-test-'));
    tempDirs.push(dir);
    const dbPath = join(dir, 'jobs.db');
    const handle = openDatabase(dbPath);
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath,
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const runner = new JobRunner(handle.db, 1);
    runner.register('test:work', async (_payload, ctx) => {
      ctx.reportProgress(0.5);
      await new Promise((r) => setTimeout(r, 30));
      return { done: true };
    });

    const id1 = runner.submit('test:work', {});
    const id2 = runner.submit('test:work', {});

    // id2 is queued while id1 runs (concurrency=1); cancel id2
    expect(runner.cancel(id2)).toBe(true);
    expect(runner.queue.get(id2)?.status).toBe('cancelled');

    await new Promise((r) => setTimeout(r, 80));
    expect(runner.queue.get(id1)?.status).toBe('completed');

    // Simulate crash recovery: insert a running job and call markInterruptedOnStartup
    const crashedId = runner.queue.enqueue('test:work', {});
    runner.queue.markRunning(crashedId);
    expect(runner.queue.markInterruptedOnStartup()).toBe(1);
    expect(runner.queue.get(crashedId)?.status).toBe('interrupted');
    expect(runner.queue.get(crashedId)?.interrupted).toBe(true);

    handle.close();
  });
});
