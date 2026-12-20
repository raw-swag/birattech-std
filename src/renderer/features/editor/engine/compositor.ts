import type { Clip, TimelineProject, TrackKind } from '@shared/timeline/model';

export interface ActiveLayer {
  trackId: string;
  trackKind: TrackKind;
  order: number;
  clip: Clip;
}

export function computeActiveLayers(project: TimelineProject, frame: number): ActiveLayer[] {
  const layers: ActiveLayer[] = [];
  const sortedTracks = [...project.tracks].sort((a, b) => a.order - b.order);

  for (const track of sortedTracks) {
    if (track.muted) continue;
    for (const clip of track.clips) {
      if (frame >= clip.startFrame && frame < clip.startFrame + clip.durationFrames) {
        layers.push({
          trackId: track.id,
          trackKind: track.kind,
          order: track.order,
          clip,
        });
      }
    }
  }
  return layers;
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  project: TimelineProject,
  frame: number,
  options: {
    safeAreaVisible?: boolean;
    resolveMedia?: (assetId: string) => HTMLImageElement | HTMLVideoElement | null;
  } = {},
): void {
  const { width, height } = project.settings;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, width, height);

  const layers = computeActiveLayers(project, frame);
  for (const layer of layers) {
    const { clip } = layer;
    ctx.save();
    ctx.globalAlpha = clip.transform.opacity;
    ctx.translate(width / 2 + clip.transform.x, height / 2 + clip.transform.y);
    ctx.rotate((clip.transform.rotation * Math.PI) / 180);
    ctx.scale(clip.transform.scale, clip.transform.scale);

    if (clip.textContent) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(clip.textContent, 0, 0);
    } else if (clip.assetId) {
      const media = options.resolveMedia?.(clip.assetId) ?? null;
      if (media) {
        ctx.drawImage(media, -width / 2, -height / 2, width, height);
      } else {
        // Missing media placeholder (never silent black)
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-width / 2, -height / 2, width, height);
        ctx.fillStyle = '#F59E0B';
        ctx.font = 'bold 36px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Missing Media: ${clip.assetId}`, 0, 0);
      }
    }

    ctx.restore();
  }

  if (options.safeAreaVisible) {
    ctx.save();
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(width * 0.08, height * 0.12, width * 0.84, height * 0.72);
    ctx.restore();
  }
}
