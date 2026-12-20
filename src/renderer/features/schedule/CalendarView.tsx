import { detectScheduleConflicts, type ScheduledPost } from '@shared/schedule/model';

interface CalendarViewProps {
  posts: ScheduledPost[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export function CalendarView({ posts, onApprove, onReject }: CalendarViewProps) {
  const conflicts = detectScheduleConflicts(posts);

  return (
    <div className="flex flex-col gap-3 p-4 text-xs text-slate-200">
      <h2 className="text-sm font-semibold text-slate-100">Content Calendar &amp; Approvals</h2>

      {conflicts.length > 0 && (
        <div role="alert" className="rounded border border-amber-500/40 bg-amber-950/40 p-2 text-amber-200">
          {conflicts.length} scheduling conflict(s) detected (posts within 30 minutes).
        </div>
      )}

      {posts.length === 0 ? (
        <div className="rounded border border-slate-800 bg-slate-900/50 p-6 text-center text-slate-400">
          No scheduled posts yet.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-900 p-3"
            >
              <div>
                <div className="font-medium text-slate-100">{post.title}</div>
                <div className="text-[11px] text-slate-400">
                  {post.scheduledAtIso} · Status: <strong>{post.status}</strong>
                </div>
              </div>
              {post.status === 'pending_approval' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onApprove(post.id)}
                    className="rounded bg-emerald-700 px-2.5 py-1 font-medium text-white hover:bg-emerald-600"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onReject(post.id)}
                    className="rounded bg-rose-700 px-2.5 py-1 font-medium text-white hover:bg-rose-600"
                  >
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
