import { useQuery } from '@tanstack/react-query';
import { Badge, EmptyState, ErrorState, Panel, Skeleton, Tabs } from '../../design-system';
import { api } from '../../lib/api';

export function AiHistoryPage() {
  const genQuery = useQuery({
    queryKey: ['ai:listGenerations'],
    queryFn: () => api.invoke('ai:listGenerations', { limit: 50 }),
  });

  const promptsQuery = useQuery({
    queryKey: ['prompts:list'],
    queryFn: () => api.invoke('prompts:list', {}),
  });

  return (
    <div className="space-y-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">
          Prompts & Generation History
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Inspect versioned prompt templates and real AI generation logs.
        </p>
      </header>

      <Tabs
        items={[
          {
            id: 'history',
            label: 'Generation History',
            content: genQuery.isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : genQuery.isError ? (
              <ErrorState message={genQuery.error.message} />
            ) : !genQuery.data || genQuery.data.generations.length === 0 ? (
              <EmptyState
                title="No generations recorded yet"
                description="Run Strategy or Script generation to see real logs here."
              />
            ) : (
              <Panel title="Recent Generations">
                <ul className="divide-y divide-[var(--color-border)] text-sm">
                  {genQuery.data.generations.map((g) => (
                    <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <div>
                        <span className="font-medium">{g.kind}</span>{' '}
                        <span className="text-xs text-[var(--color-text-muted)]">
                          ({g.modelName})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone={g.valid ? 'success' : 'danger'}>
                          {g.valid ? 'Valid' : 'Invalid'}
                        </Badge>
                        <span className="text-xs text-[var(--color-text-muted)]">
                          {g.durationMs}ms
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Panel>
            ),
          },
          {
            id: 'prompts',
            label: 'Prompt Templates',
            content: promptsQuery.isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : !promptsQuery.data || promptsQuery.data.templates.length === 0 ? (
              <EmptyState
                title="No custom prompt versions"
                description="Built-in default templates are active."
              />
            ) : (
              <Panel title="Prompt Versions">
                <ul className="divide-y divide-[var(--color-border)] text-sm">
                  {promptsQuery.data.templates.map((t) => (
                    <li key={t.id} className="flex items-center justify-between py-2">
                      <span>
                        {t.key} (v{t.version})
                      </span>
                      <Badge tone={t.active ? 'success' : 'neutral'}>
                        {t.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </Panel>
            ),
          },
        ]}
      />
    </div>
  );
}
