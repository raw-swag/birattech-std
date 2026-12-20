import { Redo2, Scissors, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { createId } from '@shared/ids';
import { IconButton } from '../../../design-system';
import { useEditorStore } from '../../../stores/editorStore';
import { Playhead } from './Playhead';
import { Ruler } from './Ruler';
import { TrackRow } from './Track';

export function Timeline() {
  const { project, currentFrame, pxPerFrame, selectedClipIds, setFrame, setZoom, selectClip, dispatchOp, undo, redo } =
    useEditorStore();

  if (!project) {
    return (
      <p className="text-sm text-[var(--color-text-muted)]">
        Open a project to view its timeline.
      </p>
    );
  }

  const fps = project.settings.fps;
  const totalFrames = Math.max(300, ...project.tracks.flatMap((t) => t.clips.map((c) => c.startFrame + c.durationFrames)));

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <IconButton label="Undo" size="sm" onClick={undo}>
            <Undo2 className="h-4 w-4" />
          </IconButton>
          <IconButton label="Redo" size="sm" onClick={redo}>
            <Redo2 className="h-4 w-4" />
          </IconButton>
          <IconButton
            label="Split at playhead"
            size="sm"
            disabled={selectedClipIds.length !== 1}
            onClick={() => {
              const clipId = selectedClipIds[0];
              if (!clipId) return;
              const track = project.tracks.find((t) => t.clips.some((c) => c.id === clipId));
              const clip = track?.clips.find((c) => c.id === clipId);
              if (!track || !clip) return;
              if (currentFrame > clip.startFrame && currentFrame < clip.startFrame + clip.durationFrames) {
                dispatchOp({
                  type: 'splitClip',
                  trackId: track.id,
                  clipId,
                  atFrame: currentFrame,
                  rightClipId: createId(),
                });
              }
            }}
          >
            <Scissors className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="flex items-center gap-1">
          <IconButton label="Zoom out" size="sm" onClick={() => setZoom(pxPerFrame / 1.5)}>
            <ZoomOut className="h-4 w-4" />
          </IconButton>
          <IconButton label="Zoom in" size="sm" onClick={() => setZoom(pxPerFrame * 1.5)}>
            <ZoomIn className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      <div className="relative flex-1 overflow-auto rounded border border-[var(--color-border)]">
        <div className="relative min-w-full">
          <div className="flex">
            <div className="w-40 shrink-0 border-r border-b border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium">
              Tracks
            </div>
            <div className="relative flex-1">
              <Ruler fps={fps} totalFrames={totalFrames} pxPerFrame={pxPerFrame} onSeek={setFrame} />
              <Playhead frame={currentFrame} pxPerFrame={pxPerFrame} />
            </div>
          </div>
          {project.tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              pxPerFrame={pxPerFrame}
              selectedClipIds={selectedClipIds}
              onSelectClip={selectClip}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
