import { useQuery } from '@tanstack/react-query';
import { FolderOpen, RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Panel,
  Skeleton,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function DiagnosticsPage() {
  const { pushToast } = useToast();

  const logsQuery = useQuery({
    queryKey: ['logs:tail'],
    queryFn: () => api.invoke('logs:tail', { limit: 200 }),
  });

  async function handleOpenFolder() {
    try {
      const res = await api.invoke('logs:openFolder', {});
      if (!res.opened) {
        pushToast(res.error ?? 'Could not open logs folder', 'error');
      }
    } catch (error) {
      pushToast(error instanceof Error ? error.message : 'Failed to open logs folder', 'error');
    }
  }

  return (
    <div className="space-y-4 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-primary)]">Diagnostics & Logs</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Recent structured application logs (secrets and tokens are automatically redacted).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void logsQuery.refetch()}
            disabled={logsQuery.isFetching}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button variant="primary" size="sm" onClick={() => void handleOpenFolder()}>
            <FolderOpen className="h-4 w-4" />
            Open logs folder
          </Button>
        </div>
      </header>

      <Panel
        title="Log Tail"
        actions={
          logsQuery.data && (
            <div className="flex items-center gap-2">
              {logsQuery.data.usingFallback && <Badge tone="warning">Temp fallback dir</Badge>}
              <span className="font-mono text-xs text-[var(--color-text-muted)]">
                {logsQuery.data.logsDir}
              </span>
            </div>
          )
        }
      >
        {logsQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
        ) : logsQuery.isError ? (
          <ErrorState
            message={logsQuery.error.message}
            onRetry={() => void logsQuery.refetch()}
          />
        ) : !logsQuery.data || logsQuery.data.lines.length === 0 ? (
          <EmptyState title="No log entries yet" description="Application logs will appear here." />
        ) : (
          <pre className="max-h-[60vh] overflow-auto rounded-[var(--radius-md)] bg-slate-900 p-3 font-mono text-xs text-slate-100">
            {logsQuery.data.lines.join('\n')}
          </pre>
        )}
      </Panel>
    </div>
  );
}
