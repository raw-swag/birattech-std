import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, EmptyState, Panel, useToast } from '../../design-system';
import { api } from '../../lib/api';

export function DuplicatesPanel() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const dupQuery = useQuery({
    queryKey: ['assets:duplicates'],
    queryFn: () => api.invoke('assets:duplicates', {}),
  });

  const mergeMutation = useMutation({
    mutationFn: (vars: { keepId: string; removeIds: string[] }) =>
      api.invoke('assets:mergeDuplicates', vars),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['assets:duplicates'] });
      void queryClient.invalidateQueries({ queryKey: ['assets:list'] });
      pushToast(`Merged ${res.merged} duplicate(s)`, 'success');
    },
  });

  const groups = dupQuery.data?.groups ?? [];
  if (groups.length === 0) {
    return (
      <EmptyState
        title="No duplicate assets"
        description="All active assets have unique SHA-256 hashes."
      />
    );
  }

  return (
    <div className="space-y-3">
      {groups.map((g) => {
        const keep = g.assets[0];
        const removeIds = g.assets.slice(1).map((a) => a.id);
        if (!keep) return null;
        return (
          <Panel
            key={g.sha256}
            title={`SHA-256: ${g.sha256.slice(0, 12)}... (${g.assets.length} copies)`}
            actions={
              <Button
                size="sm"
                onClick={() => mergeMutation.mutate({ keepId: keep.id, removeIds })}
              >
                Keep oldest & merge
              </Button>
            }
          >
            <ul className="space-y-1 text-xs text-[var(--color-text-muted)]">
              {g.assets.map((a) => (
                <li key={a.id}>
                  {a.displayName} ({a.id})
                </li>
              ))}
            </ul>
          </Panel>
        );
      })}
    </div>
  );
}
