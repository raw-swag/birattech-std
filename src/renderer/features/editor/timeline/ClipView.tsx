import { useRef } from 'react';
import type { Clip } from '@shared/timeline/model';
import { useEditorStore } from '../../../stores/editorStore';
import { frameToPx, pxToFrame } from '../engine/projectAdapter';
import { computeClipDrop } from '../interactions/dragClip';

export function ClipView({
  trackId,
  clip,
  pxPerFrame,
  selected,
  onSelect,
}: {
  trackId: string;
  clip: Clip;
  pxPerFrame: number;
  selected: boolean;
  onSelect: (multi: boolean) => void;
}) {
  const { project, currentFrame, dispatchOp } = useEditorStore();
  const dragRef = useRef<{ startX: number; origFrame: number; key: string } | null>(null);

  const left = frameToPx(clip.startFrame, pxPerFrame);
  const width = Math.max(16, frameToPx(clip.durationFrames, pxPerFrame));
  const isPlaceholder = !clip.assetId && !clip.textContent;

  return (
    <button
      type="button"
      onClick={(e) => onSelect(e.shiftKey || e.ctrlKey || e.metaKey)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
          startX: e.clientX,
          origFrame: clip.startFrame,
          key: `drag-${clip.id}-${Date.now()}`,
        };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current || !project) return;
        const deltaFrames = pxToFrame(e.clientX - dragRef.current.startX, pxPerFrame);
        const proposed = dragRef.current.origFrame + (e.clientX >= dragRef.current.startX ? deltaFrames : -pxToFrame(dragRef.current.startX - e.clientX, pxPerFrame));
        const drop = computeClipDrop(project, trackId, clip.id, proposed, [0, currentFrame], true);
        if (drop.valid) {
          dispatchOp(
            { type: 'moveClip', trackId, clipId: clip.id, startFrame: drop.startFrame },
            dragRef.current.key,
          );
        }
      }}
      onPointerUp={() => {
        dragRef.current = null;
      }}
      style={{ left: `${left}px`, width: `${width}px` }}
      className={`absolute top-1 bottom-1 cursor-grab truncate rounded px-2 text-left text-xs font-medium transition-colors active:cursor-grabbing ${
        selected
          ? 'border-2 border-[var(--color-accent)] bg-[var(--color-primary)] text-white'
          : isPlaceholder
            ? 'border border-dashed border-[var(--color-warning)] bg-[var(--color-warning-soft)] text-[var(--color-warning)]'
            : 'border border-[var(--color-border)] bg-[var(--color-accent-soft)] text-[var(--color-primary)]'
      }`}
    >
      {clip.textContent ?? clip.assetId ?? 'Placeholder'}
    </button>
  );
}
