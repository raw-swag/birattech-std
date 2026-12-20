import type { SubtitleCue } from './model';

export interface TranscriptInputSegment {
  text: string;
  startMs: number;
  endMs: number;
  words?: Array<{ text: string; startMs: number; endMs: number }>;
}

export function transcriptToCues(
  segments: TranscriptInputSegment[],
  fps = 30,
): SubtitleCue[] {
  return segments
    .filter((s) => s.text.trim().length > 0)
    .map((seg, idx) => {
      const startFrame = Math.max(0, Math.round((seg.startMs / 1000) * fps));
      const endFrame = Math.max(startFrame + 1, Math.round((seg.endMs / 1000) * fps));
      return {
        id: `stt-cue-${idx + 1}`,
        startFrame,
        endFrame,
        text: seg.text.trim(),
        ...(seg.words
          ? {
              words: seg.words.map((w) => ({
                text: w.text,
                startFrame: Math.max(0, Math.round((w.startMs / 1000) * fps)),
                endFrame: Math.max(1, Math.round((w.endMs / 1000) * fps)),
              })),
            }
          : {}),
      };
    });
}
