import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, FolderOpen, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Skeleton,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';

export function ProjectsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const [newName, setNewName] = useState('');
  const [showTrashed, setShowTrashed] = useState(false);
  const [trashTarget, setTrashTarget] = useState<{ id: string; name: string } | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects:list', showTrashed],
    queryFn: () => api.invoke('projects:list', { includeTrashed: showTrashed }),
  });

  const recoveryQuery = useQuery({
    queryKey: ['projects:recoveryScan'],
    queryFn: () => api.invoke('projects:recoveryScan', {}),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => api.invoke('projects:create', { name }),
    onSuccess: () => {
      setNewName('');
      void queryClient.invalidateQueries({ queryKey: ['projects:list'] });
      pushToast('Project created', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => api.invoke('projects:duplicate', { id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects:list'] });
      pushToast('Project duplicated', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const trashMutation = useMutation({
    mutationFn: (id: string) => api.invoke('projects:trash', { id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects:list'] });
      pushToast('Project moved to trash', 'info');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => api.invoke('projects:restore', { id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects:list'] });
      pushToast('Project restored', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const recoverMutation = useMutation({
    mutationFn: (projectId: string) => api.invoke('projects:recover', { projectId }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['projects:recoveryScan'] });
      void queryClient.invalidateQueries({ queryKey: ['projects:list'] });
      pushToast('Project recovered from snapshot', 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  return (
    <div className="space-y-4 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-primary)]">Projects</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Local-first Reel projects with atomic saves and snapshot recovery.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowTrashed((v) => !v)}
        >
          {showTrashed ? 'Hide Trash' : 'Show Trash'}
        </Button>
      </header>

      {recoveryQuery.data &&
        (recoveryQuery.data.dirtyExit || recoveryQuery.data.items.length > 0) && (
          <Panel title="Recovery Notice">
            <p className="text-sm text-[var(--color-text-muted)]">
              {recoveryQuery.data.dirtyExit
                ? 'The previous session did not exit cleanly.'
                : 'Some project files need recovery.'}
            </p>
            {recoveryQuery.data.items.length > 0 && (
              <ul className="mt-2 space-y-2">
                {recoveryQuery.data.items.map((item) => (
                  <li key={item.projectId} className="flex items-center justify-between text-sm">
                    <span>
                      {item.name} ({item.reason})
                    </span>
                    {item.recoverable && (
                      <Button
                        size="sm"
                        onClick={() => recoverMutation.mutate(item.projectId)}
                        disabled={recoverMutation.isPending}
                      >
                        Recover from snapshot
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}

      <Panel title="Create Project">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (newName.trim()) {
              createMutation.mutate(newName.trim());
            }
          }}
        >
          <Input
            placeholder="New Reel project name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button type="submit" disabled={!newName.trim() || createMutation.isPending}>
            <Plus className="h-4 w-4" />
            Create
          </Button>
        </form>
      </Panel>

      <Panel title="Project List">
        {projectsQuery.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : projectsQuery.isError ? (
          <ErrorState
            message={projectsQuery.error.message}
            onRetry={() => void projectsQuery.refetch()}
          />
        ) : !projectsQuery.data || projectsQuery.data.projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create your first Biratech Reel project above."
          />
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {projectsQuery.data.projects.map((proj) => (
              <li key={proj.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[var(--color-text)]">{proj.name}</span>
                    <Badge tone={proj.deletedAt ? 'danger' : 'neutral'}>
                      {proj.deletedAt ? 'trashed' : proj.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    {proj.width}×{proj.height} @ {proj.fps}fps
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {proj.deletedAt ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => restoreMutation.mutate(proj.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => void navigate('/editor')}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Open
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => duplicateMutation.mutate(proj.id)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Duplicate
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setTrashTarget({ id: proj.id, name: proj.name })}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Trash
                      </Button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ConfirmDialog
        open={trashTarget !== null}
        onClose={() => setTrashTarget(null)}
        onConfirm={() => {
          if (trashTarget) trashMutation.mutate(trashTarget.id);
        }}
        title="Move project to trash"
        message={`Move "${trashTarget?.name ?? ''}" to trash? You can restore it later.`}
        confirmLabel="Move to trash"
        destructive
      />
    </div>
  );
}
