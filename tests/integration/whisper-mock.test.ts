import { describe, expect, it } from 'vitest';
import { parseWhisperJson } from '@main/ai/adapters/whisperCpp';
import { transcriptToCues } from '@shared/subtitles/fromTranscript';

describe('whisper.cpp STT parser & cue generator', () => {
  it('parses whisper.cpp JSON and converts segments to subtitle cues', () => {
    const sampleJson = JSON.stringify({
      result: { language: 'en' },
      transcription: [
        {
          offsets: { from: 0, to: 1500 },
          text: ' Hello Biratech ',
          tokens: [
            { text: 'Hello', offsets: { from: 0, to: 600 } },
            { text: 'Biratech', offsets: { from: 600, to: 1500 } },
          ],
        },
      ],
    });

    const parsed = parseWhisperJson(sampleJson);
    expect(parsed.language).toBe('en');
    expect(parsed.segments).toHaveLength(1);

    const cues = transcriptToCues(parsed.segments, 30);
    expect(cues).toHaveLength(1);
    expect(cues[0]?.startFrame).toBe(0);
    expect(cues[0]?.endFrame).toBe(45);
    expect(cues[0]?.words).toHaveLength(2);
  });
});
