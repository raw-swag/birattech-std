import { describe, expect, it } from 'vitest';
import { detectTool, meetsMinimumVersion, parseToolVersion } from '@main/features/tools/detect';

describe('tool detection', () => {
  it('parses ffmpeg version strings and checks minimum version (>= 5.0)', () => {
    expect(parseToolVersion('ffmpeg version 6.1.1-full_build Copyright (c) 2000-2023')).toBe('6.1.1-full_build');
    expect(parseToolVersion('ffmpeg version n7.0.2')).toBe('n7.0.2');
    expect(meetsMinimumVersion('6.1.1')).toBe(true);
    expect(meetsMinimumVersion('4.4.2')).toBe(false);
    expect(meetsMinimumVersion(null)).toBe(false);
  });

  it('returns found: false cleanly for a non-existent binary', async () => {
    const res = await detectTool('ffmpeg', 'non-existent-ffmpeg-binary-xyz');
    expect(res.found).toBe(false);
    expect(res.version).toBeNull();
    expect(res.meetsMinimum).toBe(false);
  });
});
