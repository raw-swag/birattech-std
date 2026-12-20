export const MIN_PX_PER_FRAME = 0.5;
export const MAX_PX_PER_FRAME = 16;

export function clampZoom(pxPerFrame: number): number {
  return Math.max(MIN_PX_PER_FRAME, Math.min(MAX_PX_PER_FRAME, pxPerFrame));
}

export function frameToPx(frame: number, pxPerFrame: number): number {
  return Math.max(0, frame) * clampZoom(pxPerFrame);
}

export function pxToFrame(px: number, pxPerFrame: number): number {
  const z = clampZoom(pxPerFrame);
  return Math.max(0, Math.round(px / z));
}
