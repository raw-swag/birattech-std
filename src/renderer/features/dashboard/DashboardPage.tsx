import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { Badge, Button, EmptyState, ErrorState, Panel, Skeleton } from '../../design-system';
import { api } from '../../lib/api';

export function DashboardPage() {
  const navigate = useNavigate();

  const summaryQuery = useQuery({
    queryKey: ['dashboard:summary'],
    queryFn: () => api.invoke('dashboard:summary', {}),
  });

  const settingsQuery = useQuery({
    queryKey: ['settings:getAll'],
    queryFn: () => api.invoke('settings:getAll', {}),
  });

  return (
    <div className="space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-primary)]">Dashboard</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Local workspace overview (real database counts only).
          </p>
        </div>
        <div className="flex items-center gap-2">
          {settingsQuery.data && !settingsQuery.data['onboarding.completed'] && (
            <Button variant="secondary" size="sm" onClick={() => void navigate('/onboarding')}>
              Complete Setup
            </Button>
          )}
          <Button size="sm" onClick={() => void navigate('/projects')}>
            Open Projects
          </Button>
        </div>
      </header>

      {summaryQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : summaryQuery.isError ? (
        <ErrorState
          message={summaryQuery.error.message}
          onRetry={() => void summaryQuery.refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Panel title="Total Projects">
              <div className="text-2xl font-semibold text-[var(--color-primary)]">
                {summaryQuery.data?.projectCount ?? 0}
              </div>
            </Panel>
            <Panel title="Drafts">
              <div className="text-2xl font-semibold text-[var(--color-primary)]">
                {summaryQuery.data?.draftCount ?? 0}
              </div>
            </Panel>
            <Panel title="Renders & Insights">
              <Badge tone="neutral">Available after Phase 6 & 9</Badge>
            </Panel>
          </div>

          <Panel title="Recent Activity">
            {!summaryQuery.data || summaryQuery.data.recentActivity.length === 0 ? (
              <EmptyState
                title="No activity recorded yet"
                description="Actions such as creating projects or updating settings will appear here."
              />
            ) : (
              <ul className="divide-y divide-[var(--color-border)] text-sm">
                {summaryQuery.data.recentActivity.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2">
                    <span>{item.summary}</span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {new Date(item.at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
