import { mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { FakeLlmProvider } from '@main/ai/testing/fakeProvider';
import { openDatabase } from '@main/db/client';
import { runMigrations } from '@main/db/migrate';
import { ScriptsService } from '@main/features/scripts/service';
import type { ScriptScene } from '@shared/schemas/script';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

const makeScene = (order: number, text: string): ScriptScene => ({
  id: `scene-${order + 1}`,
  order,
  durationSec: 5,
  voiceover: text,
  onScreenText: text,
  visualDirection: 'B-roll',
  transition: 'cut',
  soundSuggestion: '',
});

describe('ScriptsService partial regeneration & locking', () => {
  it('regenerates scene 3 leaving scenes 1,2,4 unchanged, and blocks edits on locked versions', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'brs-script-test-'));
    tempDirs.push(dir);
    const handle = openDatabase(join(dir, 'studio.db'));
    runMigrations({
      sqlite: handle.sqlite,
      db: handle.db,
      dbPath: join(dir, 'studio.db'),
      migrationsFolder: resolve(import.meta.dirname, '../../drizzle'),
    });

    const service = new ScriptsService(handle.db);
    const created = service.repo.create('Test Script', {
      hooks: ['Hook 1'],
      selectedHookIndex: 0,
      scenes: [
        makeScene(0, 'Scene 1 original'),
        makeScene(1, 'Scene 2 original'),
        makeScene(2, 'Scene 3 original'),
        makeScene(3, 'Scene 4 original'),
      ],
      voiceover: '',
      cta: 'Follow',
      caption: '',
      hashtags: [],
    });

    const newScene3 = makeScene(2, 'Scene 3 regenerated');
    const provider = new FakeLlmProvider([JSON.stringify(newScene3)]);

    const v2 = await service.regenerateScene(provider, 'fake', created.script.id, 2, 'Make punchier');
    expect(v2.versionNo).toBe(2);
    expect(v2.scenes[0]?.voiceover).toBe('Scene 1 original');
    expect(v2.scenes[1]?.voiceover).toBe('Scene 2 original');
    expect(v2.scenes[2]?.voiceover).toBe('Scene 3 regenerated');
    expect(v2.scenes[3]?.voiceover).toBe('Scene 4 original');

    service.repo.lockVersion(v2.id);
    await expect(
      service.regenerateScene(provider, 'fake', created.script.id, 0, 'Try edit'),
    ).rejects.toThrow(/Locked script version/);

    handle.close();
  });
});
