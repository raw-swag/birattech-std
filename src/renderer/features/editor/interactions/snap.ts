export interface SnapResult {
  frame: number;
  snapped: boolean;
  guideFrame?: number;
}

export function findSnapTarget(
  candidateFrame: number,
  targets: number[],
  thresholdFrames = 5,
): SnapResult {
  let bestFrame = candidateFrame;
  let bestDist = thresholdFrames + 1;

  for (const t of targets) {
    const dist = Math.abs(candidateFrame - t);
    if (dist <= thresholdFrames && dist < bestDist) {
      bestDist = dist;
      bestFrame = t;
    }
  }

  if (bestDist <= thresholdFrames) {
    return { frame: bestFrame, snapped: true, guideFrame: bestFrame };
  }
  return { frame: Math.max(0, candidateFrame), snapped: false };
}
