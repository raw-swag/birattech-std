import type { Clip } from '@shared/timeline/model';

export type HandleMode = 'move' | 'scale' | 'rotate';

export function computeTransformDrag(
  start: Clip['transform'],
  deltaX: number,
  deltaY: number,
  mode: HandleMode,
  aspectLock = false,
): Clip['transform'] {
  if (mode === 'move') {
    return {
      ...start,
      x: Math.round(start.x + deltaX),
      y: Math.round(start.y + deltaY),
    };
  }
  if (mode === 'scale') {
    const delta = aspectLock ? Math.max(deltaX, deltaY) : (deltaX + deltaY) / 2;
    const nextScale = Math.max(0.1, Math.min(5, Number((start.scale + delta / 200).toFixed(3))));
    return { ...start, scale: nextScale };
  }
  return {
    ...start,
    rotation: Math.round(start.rotation + deltaX * 0.5),
  };
}
