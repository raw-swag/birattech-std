import type { Clip, TimelineProject, TrackKind } from '@shared/timeline/model';
import { computeTransitionProgress } from '@shared/timeline/ops/transition';
import { interpolateKeyframes } from '@shared/timeline/ops/keyframes';
import { layoutTextLines } from '@shared/timeline/text/layout';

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
    const localFrame = frame - clip.startFrame;
    const kf = clip.keyframes;
    const tx = interpolateKeyframes(kf?.x, localFrame, clip.transform.x);
    const ty = interpolateKeyframes(kf?.y, localFrame, clip.transform.y);
    const tScale = interpolateKeyframes(kf?.scale, localFrame, clip.transform.scale);
    const tRot = interpolateKeyframes(kf?.rotation, localFrame, clip.transform.rotation);
    const tOpacity = interpolateKeyframes(kf?.opacity, localFrame, clip.transform.opacity);

    ctx.save();
    ctx.globalAlpha = tOpacity * (layer.transitionAlpha ?? 1);
    ctx.translate(
      width / 2 + tx + (layer.transitionOffsetX ?? 0),
      height / 2 + ty,
    );
    ctx.rotate((tRot * Math.PI) / 180);
    const scale = tScale * (layer.transitionScale ?? 1);
    ctx.scale(scale, scale);

    if (clip.textContent) {
      const style = clip.textStyle;
      const fontSize = style?.fontSize ?? 56;
      const fontWeight = style?.fontWeight ?? 700;
      const fontFamily = style?.fontFamily ?? 'sans-serif';
      const lineHeight = style?.lineHeight ?? 1.2;
      const maxWidth = style?.maxWidth ?? 900;
      const layout = layoutTextLines({
        text: clip.textContent,
        fontSize,
        lineHeight,
        maxWidth,
        letterSpacing: style?.letterSpacing ?? 0,
      });

      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textAlign = style?.align ?? 'center';
      ctx.textBaseline = 'middle';

      if (style?.backgroundColor) {
        ctx.fillStyle = style.backgroundColor;
        const pad = 16;
        ctx.fillRect(
          -maxWidth / 2 - pad,
          -layout.totalHeight / 2 - pad,
          maxWidth + pad * 2,
          layout.totalHeight + pad * 2,
        );
      }

      if (style?.shadowBlur && style.shadowBlur > 0) {
        ctx.shadowColor = style.shadowColor;
        ctx.shadowBlur = style.shadowBlur;
      }

      const startY = -((layout.lines.length - 1) * layout.lineHeightPx) / 2;
      layout.lines.forEach((line, idx) => {
        const yPos = startY + idx * layout.lineHeightPx;
        if (style?.strokeWidth && style.strokeWidth > 0) {
          ctx.strokeStyle = style.strokeColor;
          ctx.lineWidth = style.strokeWidth;
          ctx.strokeText(line, 0, yPos);
        }
        ctx.fillStyle = style?.color ?? '#FFFFFF';
        ctx.fillText(line, 0, yPos);
      });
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
