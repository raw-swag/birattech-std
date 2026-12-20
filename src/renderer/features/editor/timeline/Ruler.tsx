import { framesToTimecode } from '@shared/timeline/time';
import { frameToPx, pxToFrame } from '../engine/projectAdapter';

export function Ruler({
  fps,
  totalFrames,
  pxPerFrame,
  onSeek,
}: {
  fps: number;
  totalFrames: number;
  pxPerFrame: number;
  onSeek: (frame: number) => void;
}) {
  const stepFrames = fps * 2;
  const ticks: number[] = [];
  for (let f = 0; f <= totalFrames; f += stepFrames) {
    ticks.push(f);
  }

  return (
    <div
      role="slider"
      aria-label="Timeline ruler"
      aria-valuemin={0}
      aria-valuemax={totalFrames}
      aria-valuenow={0}
      tabIndex={0}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const frame = pxToFrame(e.clientX - rect.left, pxPerFrame);
        onSeek(frame);
      }}
      className="relative h-7 cursor-pointer border-b border-[var(--color-border)] bg-[var(--color-surface-muted)] select-none"
      style={{ width: `${Math.max(600, frameToPx(totalFrames, pxPerFrame))}px` }}
    >
      {ticks.map((f) => (
        <div
          key={f}
          style={{ left: `${frameToPx(f, pxPerFrame)}px` }}
          className="absolute top-0 bottom-0 border-l border-[var(--color-border)] pl-1 text-[10px] font-mono text-[var(--color-text-muted)]"
        >
          {framesToTimecode(f, fps)}
        </div>
      ))}
    </div>
  );
}
