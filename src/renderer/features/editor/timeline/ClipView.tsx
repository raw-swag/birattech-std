import type { Clip } from '@shared/timeline/model';
import { frameToPx } from '../engine/projectAdapter';

export function ClipView({
  clip,
  pxPerFrame,
  selected,
  onSelect,
}: {
  clip: Clip;
  pxPerFrame: number;
  selected: boolean;
  onSelect: (multi: boolean) => void;
}) {
  const left = frameToPx(clip.startFrame, pxPerFrame);
  const width = Math.max(16, frameToPx(clip.durationFrames, pxPerFrame));
  const isPlaceholder = !clip.assetId && !clip.textContent;

  return (
    <button
      type="button"
      onClick={(e) => onSelect(e.shiftKey || e.ctrlKey || e.metaKey)}
      style={{ left: `${left}px`, width: `${width}px` }}
      className={`absolute top-1 bottom-1 truncate rounded px-2 text-left text-xs font-medium transition-colors ${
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
