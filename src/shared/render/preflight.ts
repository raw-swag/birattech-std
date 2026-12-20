import type { TimelineProject } from '../timeline/model';
import { validateTrackRules } from '../timeline/ops/track';
import { computeProjectTotalFrames } from './plan';

export interface PreflightIssue {
  severity: 'error' | 'warning';
  message: string;
}

export function runExportPreflight(project: TimelineProject): PreflightIssue[] {
  const issues: PreflightIssue[] = [];
  const totalFrames = computeProjectTotalFrames(project);

  if (totalFrames === 0) {
    issues.push({ severity: 'error', message: 'Timeline has no clips to export.' });
  }

  const durationSec = totalFrames / (project.settings.fps || 30);
  if (durationSec > 90) {
    issues.push({
      severity: 'warning',
      message: `Duration (${durationSec.toFixed(1)}s) exceeds 90s Instagram Reels limit.`,
    });
  }

  if (project.settings.width !== 1080 || project.settings.height !== 1920) {
    issues.push({
      severity: 'warning',
      message: `Resolution ${project.settings.width}x${project.settings.height} is not 1080x1920 (9:16).`,
    });
  }

  for (const trackIssue of validateTrackRules(project)) {
    issues.push({ severity: 'error', message: trackIssue.message });
  }

  return issues;
}
