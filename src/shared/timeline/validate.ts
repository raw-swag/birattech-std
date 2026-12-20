import type { TimelineProject } from './model';

export type ValidationIssueCode =
  | 'MISSING_ASSET'
  | 'NEGATIVE_DURATION'
  | 'TRIM_OUT_OF_RANGE'
  | 'OVERLAP'
  | 'EMPTY_TRACK_GAP';

export interface ValidationIssue {
  code: ValidationIssueCode;
  severity: 'error' | 'warning';
  trackId: string;
  clipId?: string;
  message: string;
}

export function validateTimeline(
  project: TimelineProject,
  availableAssetIds?: Set<string>,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const track of project.tracks) {
    const sorted = [...track.clips].sort((a, b) => a.startFrame - b.startFrame);

    for (let i = 0; i < sorted.length; i++) {
      const clip = sorted[i]!;
      if (clip.durationFrames <= 0) {
        issues.push({
          code: 'NEGATIVE_DURATION',
          severity: 'error',
          trackId: track.id,
          clipId: clip.id,
          message: `Clip "${clip.id}" has non-positive duration.`,
        });
      }

      if (clip.sourceOutUs > 0 && clip.sourceOutUs < clip.sourceInUs) {
        issues.push({
          code: 'TRIM_OUT_OF_RANGE',
          severity: 'error',
          trackId: track.id,
          clipId: clip.id,
          message: `Clip "${clip.id}" has sourceOutUs < sourceInUs.`,
        });
      }

      if (availableAssetIds && clip.assetId && !availableAssetIds.has(clip.assetId)) {
        issues.push({
          code: 'MISSING_ASSET',
          severity: 'error',
          trackId: track.id,
          clipId: clip.id,
          message: `Clip "${clip.id}" references missing asset "${clip.assetId}".`,
        });
      }

      if (track.kind === 'video' && i > 0) {
        const prev = sorted[i - 1]!;
        const prevEnd = prev.startFrame + prev.durationFrames;
        if (clip.startFrame < prevEnd) {
          issues.push({
            code: 'OVERLAP',
            severity: 'error',
            trackId: track.id,
            clipId: clip.id,
            message: `Clip "${clip.id}" overlaps with "${prev.id}" on video track.`,
          });
        } else if (clip.startFrame > prevEnd) {
          issues.push({
            code: 'EMPTY_TRACK_GAP',
            severity: 'warning',
            trackId: track.id,
            clipId: clip.id,
            message: `Gap between "${prev.id}" and "${clip.id}" on video track.`,
          });
        }
      }
    }
  }

  return issues;
}
