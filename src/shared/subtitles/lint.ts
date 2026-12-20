import type { SubtitleCue } from './model';

export interface SubtitleLintIssue {
  cueId: string;
  code: 'OVERLAP' | 'MAX_CHARS_PER_LINE' | 'HIGH_CPS' | 'INVALID_RANGE';
  message: string;
}

export function lintSubtitles(
  cues: SubtitleCue[],
  fps = 30,
  maxCharsPerLine = 42,
  maxCps = 20,
): SubtitleLintIssue[] {
  const issues: SubtitleLintIssue[] = [];
  const sorted = [...cues].sort((a, b) => a.startFrame - b.startFrame);

  for (let i = 0; i < sorted.length; i++) {
    const cue = sorted[i]!;
    if (cue.endFrame <= cue.startFrame) {
      issues.push({
        cueId: cue.id,
        code: 'INVALID_RANGE',
        message: `Cue ${cue.id} has endFrame <= startFrame`,
      });
    }

    const lines = cue.text.split(/\r?\n/);
    if (lines.some((l) => l.length > maxCharsPerLine)) {
      issues.push({
        cueId: cue.id,
        code: 'MAX_CHARS_PER_LINE',
        message: `Cue ${cue.id} exceeds ${maxCharsPerLine} characters per line`,
      });
    }

    const durationSec = Math.max(0.1, (cue.endFrame - cue.startFrame) / fps);
    const cps = cue.text.replace(/\s+/g, '').length / durationSec;
    if (cps > maxCps) {
      issues.push({
        cueId: cue.id,
        code: 'HIGH_CPS',
        message: `Cue ${cue.id} reading speed (${cps.toFixed(1)} cps) exceeds ${maxCps} cps`,
      });
    }

    if (i < sorted.length - 1) {
      const next = sorted[i + 1]!;
      if (cue.endFrame > next.startFrame) {
        issues.push({
          cueId: cue.id,
          code: 'OVERLAP',
          message: `Cue ${cue.id} overlaps with ${next.id}`,
        });
      }
    }
  }

  return issues;
}
