import { describe, expect, it } from 'vitest';
import { parseSrt, serializeSrt } from '@shared/subtitles/srt';
import { parseVtt, serializeVtt } from '@shared/subtitles/vtt';
import { escapeAssText, generateAss } from '@shared/subtitles/ass';
import { SUBTITLE_STYLE_PRESETS } from '@shared/subtitles/style';
import { lintSubtitles } from '@shared/subtitles/lint';

describe('Subtitle engine', () => {
  it('roundtrips SRT and VTT and rejects malformed input', () => {
    const cues = [
      { id: 'cue-1', startFrame: 0, endFrame: 60, text: 'Hello world' },
      { id: 'cue-2', startFrame: 60, endFrame: 120, text: 'Second line' },
    ];

    const srt = serializeSrt(cues, 30);
    expect(parseSrt(srt, 30)).toEqual(cues);

    const vtt = serializeVtt(cues, 30);
    expect(vtt.startsWith('WEBVTT')).toBe(true);
    expect(parseVtt(vtt, 30)).toEqual(cues);

    expect(() => parseSrt('not a valid block', 30)).toThrow(/Malformed SRT/);
    expect(() => parseVtt('missing header', 30)).toThrow(/Invalid VTT/);
  });

  it('escapes ASS override tags and generates valid ASS output', () => {
    expect(escapeAssText('{\\b1}Hi\\there')).toBe('\\{\\\\b1\\}Hi\\\\there');

    const ass = generateAss(
      [{ id: 'c1', startFrame: 0, endFrame: 45, text: 'Safe {text}' }],
      SUBTITLE_STYLE_PRESETS.outline,
      30,
    );
    expect(ass).toContain('[Script Info]');
    expect(ass).toContain('[V4+ Styles]');
    expect(ass).toContain('Dialogue: 0,0:00:00.00,0:00:01.50,Default,,0,0,0,,Safe \\{text\\}');
  });

  it('flags overlapping cues, long lines, and high CPS', () => {
    const issues = lintSubtitles(
      [
        {
          id: 'c1',
          startFrame: 0,
          endFrame: 30,
          text: 'This is a very long subtitle line that definitely exceeds forty two characters',
        },
        { id: 'c2', startFrame: 20, endFrame: 50, text: 'Overlap' },
      ],
      30,
    );

    const codes = issues.map((i) => i.code);
    expect(codes).toContain('MAX_CHARS_PER_LINE');
    expect(codes).toContain('HIGH_CPS');
    expect(codes).toContain('OVERLAP');
  });
});
