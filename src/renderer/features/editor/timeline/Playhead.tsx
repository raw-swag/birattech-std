import { frameToPx } from '../engine/projectAdapter';

export function Playhead({ frame, pxPerFrame }: { frame: number; pxPerFrame: number }) {
  return (
    <div
      aria-hidden="true"
      style={{ left: `${frameToPx(frame, pxPerFrame)}px` }}
      className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-[var(--color-danger)]"
    />
  );
}
