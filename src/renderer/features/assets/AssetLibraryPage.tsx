import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useVirtualizer } from '@tanstack/react-virtual';
import { FolderPlus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { AssetSummary } from '@shared/schemas/media-metadata';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  Panel,
  Skeleton,
  SplitPane,
  useToast,
} from '../../design-system';
import { api } from '../../lib/api';
import { useAssetLibraryStore } from './assetStore';
import { AssetFilters } from './Filters';
import { TagEditor } from './TagEditor';

export function AssetLibraryView({ assets }: { assets: AssetSummary[] }) {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { activeId, setActiveId } = useAssetLibraryStore();

  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: assets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56,
    overscan: 10,
  });

  if (assets.length === 0) {
    return (
      <EmptyState
        title="No assets yet"
        description="Import videos, audio, or images using the Import button or drag-and-drop."
      />
    );
  }

  return (
    <div ref={parentRef} className="h-[60vh] overflow-auto rounded border border-[var(--color-border)] bg-[var(--color-surface)]">
      <div
        style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative', width: '100%' }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const asset = assets[virtualRow.index];
          if (!asset) return null;
          const isActive = asset.id === activeId;
          return (
            <button
              key={asset.id}
              type="button"
              onClick={() => setActiveId(asset.id)}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }}
              className={`flex items-center justify-between border-b border-[var(--color-border)] px-3 text-left text-sm ${
                isActive ? 'bg-[var(--color-accent-soft)]' : 'hover:bg-[var(--color-surface-muted)]'
              }`}
            >
              <span className="truncate font-medium">{asset.displayName}</span>
              <div className="flex items-center gap-2">
                <Badge>{asset.kind}</Badge>
                <span className="text-xs text-[var(--color-text-muted)]">
                  {Math.round(asset.sizeBytes / 1024)} KB
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AssetLibraryPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const { activeId, showTrash, setShowTrash } = useAssetLibraryStore();
  const [newFolderName, setNewFolderName] = useState('');
  const [purgeTarget, setPurgeTarget] = useState<AssetSummary | null>(null);
  const [filters, setFilters] = useState({ q: '', kind: '', orientation: '' });

  const hasSearch = Boolean(filters.q || filters.kind || filters.orientation);
  const assetsQuery = useQuery({
    queryKey: ['assets:list', showTrash, filters],
    queryFn: async () => {
      if (hasSearch && !showTrash) {
        return api.invoke('assets:search', {
          ...(filters.q ? { q: filters.q } : {}),
          ...(filters.kind ? { kind: filters.kind } : {}),
          ...(filters.orientation
            ? { orientation: filters.orientation as 'portrait' | 'landscape' | 'square' }
            : {}),
        });
      }
      return api.invoke('assets:list', { includeTrashed: showTrash });
    },
  });

  const foldersQuery = useQuery({
    queryKey: ['folders:list'],
    queryFn: () => api.invoke('folders:list', {}),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['assets:list'] });
    void queryClient.invalidateQueries({ queryKey: ['folders:list'] });
  };

  const importMutation = useMutation({
    mutationFn: (paths: string[]) => api.invoke('assets:import', { paths, storageMode: 'copied' }),
    onSuccess: (res) => {
      invalidate();
      pushToast(`Imported ${res.imported.length} asset(s)`, 'success');
    },
    onError: (err) => pushToast(err.message, 'error'),
  });

  const createFolder = useMutation({
    mutationFn: (name: string) => api.invoke('folders:create', { name, parentId: null }),
    onSuccess: () => {
      setNewFolderName('');
      invalidate();
    },
  });

  const trashMutation = useMutation({
    mutationFn: (id: string) => api.invoke('assets:trash', { id }),
    onSuccess: () => {
      invalidate();
      pushToast('Moved to trash', 'info');
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: string) => api.invoke('assets:restore', { id }),
    onSuccess: () => {
      invalidate();
      pushToast('Asset restored', 'success');
    },
  });

  const purgeMutation = useMutation({
    mutationFn: (id: string) => api.invoke('assets:purge', { id }),
    onSuccess: () => {
      invalidate();
      pushToast('Asset permanently deleted', 'warning');
    },
  });

  async function handleImportDialog() {
    const picked = await api.invoke('assets:pickDialog', {});
    if (picked.paths.length > 0) {
      importMutation.mutate(picked.paths);
    }
  }

  const allAssets = assetsQuery.data?.assets ?? [];
  const filteredAssets = showTrash
    ? allAssets.filter((a) => a.deletedAt !== null)
    : allAssets.filter((a) => a.deletedAt === null);
  const activeAsset = filteredAssets.find((a) => a.id === activeId) ?? null;

  return (
    <div
      className="flex h-full flex-col gap-4 p-6"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files) as Array<File & { path?: string }>;
        const paths = files.map((f) => f.path).filter((p): p is string => Boolean(p));
        if (paths.length > 0) {
          importMutation.mutate(paths);
        }
      }}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[var(--color-primary)]">Asset Library</h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Local media store with SHA-256 deduplication and virtualized browsing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowTrash(!showTrash)}>
            {showTrash ? 'Show Active' : 'Show Trash'}
          </Button>
          <Button size="sm" onClick={() => void handleImportDialog()}>
            <Upload className="h-4 w-4" />
            Import Media
          </Button>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        <SplitPane
          initialLeftWidth={240}
          left={
            <Panel title="Folders" className="mr-2">
              <form
                className="mb-3 flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (newFolderName.trim()) createFolder.mutate(newFolderName.trim());
                }}
              >
                <Input
                  placeholder="New folder..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                />
                <Button type="submit" size="sm" disabled={!newFolderName.trim()}>
                  <FolderPlus className="h-4 w-4" />
                </Button>
              </form>
              <ul className="space-y-1 text-sm">
                {(foldersQuery.data?.folders ?? []).map((f) => (
                  <li key={f.id} className="rounded px-2 py-1 hover:bg-[var(--color-surface-muted)]">
                    {f.name}
                  </li>
                ))}
              </ul>
            </Panel>
          }
          right={
            <div className="grid gap-4 pl-2 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {!showTrash && (
                  <AssetFilters
                    q={filters.q}
                    kind={filters.kind}
                    orientation={filters.orientation}
                    onChange={setFilters}
                  />
                )}
                {assetsQuery.isLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : assetsQuery.isError ? (
                  <ErrorState
                    message={assetsQuery.error.message}
                    onRetry={() => void assetsQuery.refetch()}
                  />
                ) : (
                  <AssetLibraryView assets={filteredAssets} />
                )}
              </div>
              <Panel title="Preview">
                {!activeAsset ? (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Select an asset to preview.
                  </p>
                ) : (
                  <div className="space-y-3 text-sm">
                    <div className="font-medium">{activeAsset.displayName}</div>
                    {activeAsset.kind === 'image' && (
                      <img
                        src={`rrs-media://asset/${activeAsset.id}`}
                        alt={activeAsset.displayName}
                        className="max-h-48 w-full rounded object-contain"
                      />
                    )}
                    {activeAsset.kind === 'video' && (
                      <video
                        src={`rrs-media://asset/${activeAsset.id}`}
                        controls
                        className="max-h-48 w-full rounded"
                      />
                    )}
                    {activeAsset.kind === 'audio' && (
                      <audio src={`rrs-media://asset/${activeAsset.id}`} controls className="w-full" />
                    )}
                    <div className="text-xs text-[var(--color-text-muted)]">
                      <div>MIME: {activeAsset.mime}</div>
                      {activeAsset.width && activeAsset.height && (
                        <div>
                          Dimensions: {activeAsset.width}×{activeAsset.height}
                        </div>
                      )}
                    </div>
                    <TagEditor assetId={activeAsset.id} />
                    <div className="flex gap-2 pt-2">
                      {activeAsset.deletedAt ? (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => restoreMutation.mutate(activeAsset.id)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setPurgeTarget(activeAsset)}
                          >
                            Purge
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => trashMutation.mutate(activeAsset.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Trash
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Panel>
            </div>
          }
        />
      </div>

      <ConfirmDialog
        open={purgeTarget !== null}
        onClose={() => setPurgeTarget(null)}
        onConfirm={() => {
          if (purgeTarget) purgeMutation.mutate(purgeTarget.id);
        }}
        title="Permanently delete asset"
        message={`Permanently delete "${purgeTarget?.displayName ?? ''}"?`}
        confirmLabel="Purge"
        destructive
      />
    </div>
  );
}
