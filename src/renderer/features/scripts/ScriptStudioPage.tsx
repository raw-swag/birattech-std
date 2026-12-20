import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Skeleton,
  SplitPane,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function ScriptStudioPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');

  const listQuery = useQuery({
    queryKey: ['scripts:list'],
    queryFn: () => api.invoke('scripts:list', {}),
  });

  const detailQuery = useQuery({
    queryKey: ['scripts:get', selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => api.invoke('scripts:get', { id: selectedId! }),
  });

  const createMutation = useMutation({
    mutationFn: (title: string) =>
      api.invoke('scripts:create', {
        title,
        content: {
          hooks: ['Hook option 1'],
          selectedHookIndex: 0,
          scenes: [
            {
              id: 'scene-1',
              order: 0,
              durationSec: 5,
              voiceover: 'Opening hook',
              onScreenText: 'Hook',
              visualDirection: 'Close-up',
              transition: 'cut',
              soundSuggestion: '',
            },
          ],
          voiceover: '',
          cta: 'Follow for more',
          caption: '',
          hashtags: [],
        },
      }),
    onSuccess: (res) => {
      setNewTitle('');
      setSelectedId(res.script.id);
      void queryClient.invalidateQueries({ queryKey: ['scripts:list'] });
      pushToast('Script created', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const lockMutation = useMutation({
    mutationFn: (versionId: string) => api.invoke('scripts:lockVersion', { versionId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['scripts:get', selectedId] });
      pushToast('Version locked', 'info');
    },
  });

  const currentVersion = detailQuery.data?.versions[0];

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">Script Studio</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Scene-by-scene Reel scripts with version history and locking.
        </p>
      </header>

      <div className="min-h-0 flex-1">
        <SplitPane
          initialLeftWidth={260}
          left={
            <Panel title="Scripts" className="mr-2">
              <form
                className="mb-3 flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newTitle.trim()) createMutation.mutate(newTitle.trim());
                }}
              >
                <Input
                  placeholder="New script title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
                <Button type="submit" size="sm" disabled={!newTitle.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
              {listQuery.isLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : (
                <ul className="space-y-1 text-sm">
                  {(listQuery.data?.scripts ?? []).map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(s.id)}
                        className={`w-full rounded px-2.5 py-1.5 text-left ${
                          s.id === selectedId
                            ? 'bg-[var(--color-accent-soft)] font-medium'
                            : 'hover:bg-[var(--color-surface-muted)]'
                        }`}
                      >
                        {s.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          }
          right={
            <div className="pl-2">
              {!selectedId ? (
                <EmptyState
                  title="Select or create a script"
                  description="Choose a script on the left to edit scenes and manage versions."
                />
              ) : detailQuery.isLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : detailQuery.isError ? (
                <ErrorState message={detailQuery.error.message} />
              ) : currentVersion ? (
                <Panel
                  title={`${detailQuery.data?.script.title ?? ''} (v${currentVersion.versionNo})`}
                  actions={
                    <div className="flex items-center gap-2">
                      <Badge tone={currentVersion.locked ? 'warning' : 'neutral'}>
                        {currentVersion.locked ? 'Locked' : 'Draft'}
                      </Badge>
                      {!currentVersion.locked && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => lockMutation.mutate(currentVersion.id)}
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Lock Version
                        </Button>
                      )}
                    </div>
                  }
                >
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="font-medium">Hooks:</span> {currentVersion.hooks.join(' | ')}
                    </div>
                    <div className="space-y-2">
                      {currentVersion.scenes.map((sc) => (
                        <div
                          key={sc.id}
                          className="rounded border border-[var(--color-border)] p-3"
                        >
                          <div className="flex justify-between font-medium">
                            <span>Scene {sc.order + 1}</span>
                            <span>{sc.durationSec}s</span>
                          </div>
                          <div className="mt-1 text-[var(--color-text-muted)]">
                            VO: {sc.voiceover}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            On-screen: {sc.onScreenText} | Visual: {sc.visualDirection}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Panel>
              ) : null}
            </div>
          }
        />
      </div>
    </div>
  );
}
