import { useState, type ReactNode } from 'react';

export function SplitPane({
  left,
  right,
  initialLeftWidth = 280,
  minLeftWidth = 180,
  maxLeftWidth = 520,
}: {
  left: ReactNode;
  right: ReactNode;
  initialLeftWidth?: number;
  minLeftWidth?: number;
  maxLeftWidth?: number;
}) {
  const clamp = (value: number) => Math.max(minLeftWidth, Math.min(maxLeftWidth, value));
  const [leftWidth, setLeftWidth] = useState(() => clamp(initialLeftWidth));

  return (
    <div className="flex h-full w-full overflow-hidden">
      <div style={{ width: `${leftWidth}px` }} className="shrink-0 overflow-auto">
        {left}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-valuenow={leftWidth}
        aria-valuemin={minLeftWidth}
        aria-valuemax={maxLeftWidth}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setLeftWidth((w) => clamp(w - 16));
          if (e.key === 'ArrowRight') setLeftWidth((w) => clamp(w + 16));
        }}
        onMouseDown={(e) => {
          const startX = e.clientX;
          const startWidth = leftWidth;
          const onMove = (moveEvent: MouseEvent) => {
            setLeftWidth(clamp(startWidth + (moveEvent.clientX - startX)));
          };
          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
        className="w-1.5 shrink-0 cursor-col-resize bg-[var(--color-border)] hover:bg-[var(--color-accent)]"
      />
      <div className="min-w-0 flex-1 overflow-auto">{right}</div>
    </div>
  );
}
