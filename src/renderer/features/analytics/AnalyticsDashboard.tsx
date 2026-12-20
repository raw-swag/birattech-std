import {
  computeEngagementRate,
  summarizeReelPerformance,
  type ReelMetricSnapshot,
} from '@shared/analytics/metrics';

interface AnalyticsDashboardProps {
  snapshots: ReelMetricSnapshot[];
}

export function AnalyticsDashboard({ snapshots }: AnalyticsDashboardProps) {
  const summary = summarizeReelPerformance(snapshots);

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <h2 className="text-sm font-semibold text-slate-100">Reels Analytics</h2>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded border border-slate-800 bg-slate-900 p-3">
          <div className="text-slate-400">Total Plays</div>
          <div className="mt-1 text-base font-bold text-slate-100">{summary.totalPlays}</div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-900 p-3">
          <div className="text-slate-400">Avg Engagement</div>
          <div className="mt-1 text-base font-bold text-cyan-400">
            {summary.avgEngagementRatePct}%
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-900 p-3">
          <div className="text-slate-400">Top Reel</div>
          <div className="mt-1 truncate text-sm font-semibold text-slate-100">
            {summary.topPerformer?.title ?? '—'}
          </div>
        </div>
      </div>

      {snapshots.length === 0 ? (
        <div className="rounded border border-slate-800 bg-slate-900/50 p-6 text-center text-slate-400">
          No published Reel insights synced yet.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {snapshots.map((s) => (
            <li
              key={s.mediaId}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 p-3"
            >
              <span className="font-medium text-slate-100">{s.title}</span>
              <span className="text-slate-400">
                {s.plays} plays · {computeEngagementRate(s)}% eng · {s.saved} saves
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
