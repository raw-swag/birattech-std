import { describe, expect, it } from 'vitest';
import {
  computeEngagementRate,
  summarizeReelPerformance,
  type ReelMetricSnapshot,
} from '@shared/analytics/metrics';

describe('Reels analytics metrics', () => {
  it('computes engagement rate and summarizes performance', () => {
    const snapshots: ReelMetricSnapshot[] = [
      { mediaId: 'm1', title: 'Reel A', plays: 1000, likes: 80, comments: 10, shares: 5, saved: 5 },
      { mediaId: 'm2', title: 'Reel B', plays: 2000, likes: 100, comments: 20, shares: 10, saved: 30 },
    ];

    expect(computeEngagementRate(snapshots[0]!)).toBe(10);
    expect(computeEngagementRate(snapshots[1]!)).toBe(8);

    const summary = summarizeReelPerformance(snapshots);
    expect(summary.totalPlays).toBe(3000);
    expect(summary.avgEngagementRatePct).toBe(9);
    expect(summary.topPerformer?.mediaId).toBe('m2');
  });
});
