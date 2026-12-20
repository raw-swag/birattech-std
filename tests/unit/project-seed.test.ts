import { describe, expect, it } from 'vitest';
import { buildProjectSeed, generateStoryboardFromScript } from '@main/features/scripts/storyboard';
import { ProjectSeedSchema } from '@shared/schemas/project-seed';
import type { ScriptScene } from '@shared/schemas/script';

describe('Storyboard & ProjectSeed', () => {
  it('generates storyboard from script and builds valid ProjectSeed with exact frame sums', () => {
    const scenes: ScriptScene[] = [
      {
        id: 's1',
        order: 0,
        durationSec: 4,
        voiceover: 'Hook line',
        onScreenText: 'Stop scrolling',
        visualDirection: 'Close up',
        transition: 'cut',
        soundSuggestion: '',
      },
      {
        id: 's2',
        order: 1,
        durationSec: 6,
        voiceover: 'Main point',
        onScreenText: 'Automate',
        visualDirection: 'Screen demo',
        transition: 'cut',
        soundSuggestion: '',
      },
    ];

    const storyboard = generateStoryboardFromScript('Demo Reel', scenes);
    expect(storyboard.shots.length).toBe(2);
    expect(storyboard.shots[0]?.needsAsset).toBe(true);

    const seed = buildProjectSeed(storyboard, 30);
    expect(ProjectSeedSchema.safeParse(seed).success).toBe(true);
    const totalFrames = seed.scenes.reduce((sum, s) => sum + s.durationFrames, 0);
    expect(totalFrames).toBe(300); // (4 + 6) * 30
    expect(seed.scenes[0]?.placeholder).toContain('Needs asset');
  });
});
