import type { Clip, TimelineProject, TrackKind } from '@shared/timeline/model';
import { computeTransitionProgress } from '@shared/timeline/ops/transition';

export interface ActiveLayer {
  trackId: string;
  trackKind: TrackKind;
  order: number;
  clip: Clip;
  transitionAlpha?: number;
  transitionOffsetX?: number;
  transitionScale?: number;
}

export function computeActiveLayers(project: TimelineProject, frame: number): ActiveLayer[] {
  const layers: ActiveLayer[] = [];
  const sortedTracks = [...project.tracks].sort((a, b) => a.order - b.order);
  const hasSolo = sortedTracks.some((t) => t.solo);

  for (const track of sortedTracks) {
    if (track.muted) continue;
    if (hasSolo && !track.solo) continue;
    for (const clip of track.clips) {
      if (frame >= clip.startFrame && frame < clip.startFrame + clip.durationFrames) {
        let transitionAlpha = 1;
        let transitionOffsetX = 0;
        let transitionScale = 1;

        if (clip.transitionOut) {
          const endFrame = clip.startFrame + clip.durationFrames;
          const progress = computeTransitionProgress(
            frame,
            endFrame,
            clip.transitionOut.durationFrames,
            clip.transitionOut.easing,
          );
          if (progress > 0) {
            switch (clip.transitionOut.type) {
              case 'crossfade':
              case 'fadeblack':
                transitionAlpha = 1 - progress;
                break;
              case 'slideleft':
                transitionOffsetX = -project.settings.width * progress;
                break;
              case 'slideright':
                transitionOffsetX = project.settings.width * progress;
                break;
              case 'zoomin':
                transitionScale = 1 + progress * 0.5;
                transitionAlpha = 1 - progress;
                break;
            }
          }
        }

        layers.push({
          trackId: track.id,
          trackKind: track.kind,
          order: track.order,
          clip,
          transitionAlpha,
          transitionOffsetX,
          transitionScale,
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
    ctx.globalAlpha = clip.transform.opacity * (layer.transitionAlpha ?? 1);
    ctx.translate(
      width / 2 + clip.transform.x + (layer.transitionOffsetX ?? 0),
      height / 2 + clip.transform.y,
    );
    ctx.rotate((clip.transform.rotation * Math.PI) / 180);
    const scale = clip.transform.scale * (layer.transitionScale ?? 1);
    ctx.scale(scale, scale);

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
