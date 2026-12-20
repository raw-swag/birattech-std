import type { Track } from '@shared/timeline/model';
import { Badge } from '../../../design-system';
import { ClipView } from './ClipView';

export function TrackRow({
  track,
  pxPerFrame,
  selectedClipIds,
  onSelectClip,
}: {
  track: Track;
  pxPerFrame: number;
  selectedClipIds: string[];
  onSelectClip: (clipId: string, multi: boolean) => void;
}) {
  return (
    <div className="flex h-12 border-b border-[var(--color-border)]">
      <div className="flex w-40 shrink-0 items-center justify-between border-r border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-xs">
        <span className="truncate font-medium">{track.name}</span>
        <Badge>{track.kind}</Badge>
      </div>
      <div className="relative flex-1 bg-[var(--color-bg)]">
        {track.clips.map((clip) => (
          <ClipView
            key={clip.id}
            trackId={track.id}
            clip={clip}
            pxPerFrame={pxPerFrame}
            selected={selectedClipIds.includes(clip.id)}
            onSelect={(multi) => onSelectClip(clip.id, multi)}
          />
        ))}
      </div>
    </div>
  );
}
