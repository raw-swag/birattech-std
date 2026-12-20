const US_PER_SECOND = 1_000_000;

export function framesToUs(frames: number, fps: number): number {
  if (fps <= 0) throw new Error('fps must be positive');
  return Math.round((frames * US_PER_SECOND) / fps);
}

export function usToFrames(us: number, fps: number): number {
  if (fps <= 0) throw new Error('fps must be positive');
  return Math.round((us * fps) / US_PER_SECOND);
}

export function framesToTimecode(frames: number, fps: number): string {
  if (fps <= 0) throw new Error('fps must be positive');
  const safe = Math.max(0, Math.floor(frames));
  const f = safe % fps;
  const totalSec = Math.floor(safe / fps);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
}
