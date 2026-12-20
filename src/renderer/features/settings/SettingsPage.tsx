import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Skeleton,
  Tabs,
  useToast,
} from '../../design-system';
import { listShortcuts } from '../../hooks/useShortcut';
import { api } from '../../lib/api';

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const settingsQuery = useQuery({
    queryKey: ['settings:getAll'],
    queryFn: () => api.invoke('settings:getAll', {}),
  });

  const [timezoneInput, setTimezoneInput] = useState('');
  const [workspaceInput, setWorkspaceInput] = useState('');
  const [ffmpegInput, setFfmpegInput] = useState('');
  const [ffprobeInput, setFfprobeInput] = useState('');

  const saveMutation = useMutation({
    mutationFn: (vars: { key: Parameters<typeof api.invoke<'settings:set'>>[1]['key']; value: unknown }) =>
      api.invoke('settings:set', vars),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['settings:getAll'] });
      pushToast('Setting saved', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const detectFfmpeg = useMutation({
    mutationFn: (customPath?: string) =>
      api.invoke('tools:detect', { tool: 'ffmpeg', ...(customPath ? { customPath } : {}) }),
  });

  const detectFfprobe = useMutation({
    mutationFn: (customPath?: string) =>
      api.invoke('tools:detect', { tool: 'ffprobe', ...(customPath ? { customPath } : {}) }),
  });

  if (settingsQuery.isLoading) {
    return (
      <div className="space-y-3 p-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (settingsQuery.isError || !settingsQuery.data) {
    return (
      <div className="p-6">
        <ErrorState
          message={settingsQuery.error?.message ?? 'Failed to load settings'}
          onRetry={() => void settingsQuery.refetch()}
        />
      </div>
    );
  }

  const s = settingsQuery.data;
  const shortcuts = listShortcuts();

  return (
    <div className="space-y-4 p-6">
      <header>
        <h1 className="text-xl font-semibold text-[var(--color-primary)]">Settings</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Application configuration, local tools, and workspace storage.
        </p>
      </header>

      <Tabs
        items={[
          {
            id: 'general',
            label: 'General',
            content: (
              <Panel title="General Settings">
                <div className="max-w-lg space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                      Timezone (IANA, default Asia/Kolkata)
                    </label>
                    <div className="flex gap-2">
                      <Input
                        placeholder={s['general.timezone']}
                        value={timezoneInput || s['general.timezone']}
                        onChange={(e) => setTimezoneInput(e.target.value)}
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          saveMutation.mutate({
                            key: 'general.timezone',
                            value: timezoneInput || s['general.timezone'],
                          })
                        }
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              </Panel>
            ),
          },
          {
            id: 'tools',
            label: 'Tools',
            content: (
              <Panel title="FFmpeg & FFprobe">
                <div className="max-w-xl space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                      FFmpeg path
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={ffmpegInput || s['tools.ffmpegPath']}
                        onChange={(e) => setFfmpegInput(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => detectFfmpeg.mutate(ffmpegInput || s['tools.ffmpegPath'])}
                      >
                        Detect
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          saveMutation.mutate({
                            key: 'tools.ffmpegPath',
                            value: ffmpegInput || s['tools.ffmpegPath'],
                          })
                        }
                      >
                        Save
                      </Button>
                    </div>
                    {detectFfmpeg.data && (
                      <div className="mt-1.5 flex items-center gap-2 text-xs">
                        <Badge tone={detectFfmpeg.data.found ? 'success' : 'danger'}>
                          {detectFfmpeg.data.found
                            ? `Found v${detectFfmpeg.data.version ?? ''}`
                            : 'Not found'}
                        </Badge>
                        {detectFfmpeg.data.error && (
                          <span className="text-[var(--color-text-muted)]">
                            {detectFfmpeg.data.error}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                      FFprobe path
                    </label>
                    <div className="flex gap-2">
                      <Input
                        value={ffprobeInput || s['tools.ffprobePath']}
                        onChange={(e) => setFfprobeInput(e.target.value)}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => detectFfprobe.mutate(ffprobeInput || s['tools.ffprobePath'])}
                      >
                        Detect
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          saveMutation.mutate({
                            key: 'tools.ffprobePath',
                            value: ffprobeInput || s['tools.ffprobePath'],
                          })
                        }
                      >
                        Save
                      </Button>
                    </div>
                    {detectFfprobe.data && (
                      <div className="mt-1.5 flex items-center gap-2 text-xs">
                        <Badge tone={detectFfprobe.data.found ? 'success' : 'danger'}>
                          {detectFfprobe.data.found
                            ? `Found v${detectFfprobe.data.version ?? ''}`
                            : 'Not found'}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              </Panel>
            ),
          },
          {
            id: 'ai',
            label: 'AI Providers',
            content: (
              <EmptyState
                title="AI Providers"
                description="Ollama, llama.cpp, whisper.cpp, Piper, and ComfyUI configuration — Not implemented yet (planned in Phase 3.0 & Phase 5.3–5.5)."
              />
            ),
          },
          {
            id: 'shortcuts',
            label: 'Shortcuts',
            content: (
              <Panel title="Keyboard Shortcuts">
                {shortcuts.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    No active shortcuts registered in this view.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--color-border)] text-sm">
                    {shortcuts.map((sc) => (
                      <li key={sc.id} className="flex justify-between py-2">
                        <span>{sc.description}</span>
                        <Badge>{sc.keys}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            ),
          },
          {
            id: 'storage',
            label: 'Storage',
            content: (
              <Panel title="Workspace Storage">
                <div className="max-w-xl space-y-2">
                  <label className="mb-1 block text-xs font-medium text-[var(--color-text)]">
                    Workspace folder
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={workspaceInput || s['general.workspacePath']}
                      onChange={(e) => setWorkspaceInput(e.target.value)}
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        saveMutation.mutate({
                          key: 'general.workspacePath',
                          value: workspaceInput || s['general.workspacePath'],
                        })
                      }
                    >
                      Save
                    </Button>
                  </div>
                </div>
              </Panel>
            ),
          },
        ]}
      />
    </div>
  );
}
