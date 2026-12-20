import { describe, expect, it } from 'vitest';
import { validateScriptTiming, type ScriptScene } from '@shared/schemas/script';

describe('validateScriptTiming', () => {
  it('flags duration mismatch and high speaking rate (> 3.5 wps)', () => {
    const scenes: ScriptScene[] = [
      {
        id: 's1',
        order: 0,
        durationSec: 2,
        voiceover: 'one two three four five six seven eight nine ten',
        onScreenText: 'Fast',
        visualDirection: 'Zoom',
        transition: 'cut',
        soundSuggestion: '',
      },
    ];

    const warnings = validateScriptTiming(scenes, 30, 5);
    expect(warnings.some((w) => w.code === 'DURATION_MISMATCH')).toBe(true);
    expect(warnings.some((w) => w.code === 'SPEAKING_RATE_HIGH')).toBe(true);
  });
});
