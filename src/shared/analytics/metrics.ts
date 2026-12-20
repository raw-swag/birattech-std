export interface ReelMetricSnapshot {
  mediaId: string;
  title: string;
  plays: number;
  likes: number;
  comments: number;
  shares: number;
  saved: number;
}

export interface PerformanceSummary {
  totalPlays: number;
  avgEngagementRatePct: number;
  topPerformer: ReelMetricSnapshot | null;
}

export function computeEngagementRate(m: ReelMetricSnapshot): number {
  if (m.plays <= 0) return 0;
  const interactions = m.likes + m.comments + m.shares + m.saved;
  return Number(((interactions / m.plays) * 100).toFixed(2));
}

export function summarizeReelPerformance(snapshots: ReelMetricSnapshot[]): PerformanceSummary {
  if (snapshots.length === 0) {
    return { totalPlays: 0, avgEngagementRatePct: 0, topPerformer: null };
  }

  let totalPlays = 0;
  let rateSum = 0;
  let topPerformer = snapshots[0]!;

  for (const s of snapshots) {
    totalPlays += s.plays;
    rateSum += computeEngagementRate(s);
    if (s.plays > topPerformer.plays) {
      topPerformer = s;
    }
  }

  return {
    totalPlays,
    avgEngagementRatePct: Number((rateSum / snapshots.length).toFixed(2)),
    topPerformer,
  };
}
