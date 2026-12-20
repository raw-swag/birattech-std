import { describe, expect, it } from 'vitest';
import {
  clampZoom,
  frameToPx,
  MAX_PX_PER_FRAME,
  MIN_PX_PER_FRAME,
  pxToFrame,
} from '@renderer/features/editor/engine/projectAdapter';

describe('timeline zoom & coordinate math', () => {
  it('clamps zoom and roundtrips frame <-> px', () => {
    expect(clampZoom(0.01)).toBe(MIN_PX_PER_FRAME);
    expect(clampZoom(100)).toBe(MAX_PX_PER_FRAME);

    const px = frameToPx(90, 2);
    expect(px).toBe(180);
    expect(pxToFrame(px, 2)).toBe(90);
  });
});
