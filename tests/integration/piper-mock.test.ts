import { describe, expect, it } from 'vitest';
import { evaluateDurationFit } from '@main/ai/adapters/piper';

describe('Piper TTS duration fitting policy', () => {
  it('accepts durations within tolerance and recommends action outside tolerance', () => {
    expect(evaluateDurationFit(155, 150, 15)).toEqual({
      fits: true,
      deltaFrames: 5,
      recommendation: 'ok',
    });

    expect(evaluateDurationFit(210, 150, 15)).toEqual({
      fits: false,
      deltaFrames: 60,
      recommendation: 'edit-script',
    });

    expect(evaluateDurationFit(90, 150, 15)).toEqual({
      fits: false,
      deltaFrames: -60,
      recommendation: 'adjust-clip-speed',
    });
  });
});
