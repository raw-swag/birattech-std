import type { BrandTokens } from '../../schemas/brand-tokens';
import type { TemplateDefinition } from '../../schemas/template';
import type { TimelineProject } from '../model';

export interface TemplateApplyInput {
  projectId: string;
  projectName: string;
  template: TemplateDefinition;
  brandTokens?: Partial<BrandTokens>;
  slotValues?: Record<string, { text?: string; assetId?: string }>;
  variantId?: string;
}

export interface TemplateApplyResult {
  project: TimelineProject;
  unfilledRequiredSlots: string[];
}

export function applyTemplateToProject(input: TemplateApplyInput): TemplateApplyResult {
  const { projectId, projectName, template, brandTokens, slotValues = {}, variantId } = input;
  const variant = variantId ? template.variants.find((v) => v.id === variantId) : undefined;
  const durationScale = variant?.durationScale ?? 1;
  const fps = variant?.fps ?? template.fps;

  const unfilledRequiredSlots: string[] = [];
  for (const slot of template.slots) {
    if (!slot.required) continue;
    const val = slotValues[slot.id];
    const hasText = Boolean(val?.text && val.text.trim().length > 0);
    const hasAsset = Boolean(val?.assetId && val.assetId.trim().length > 0);
    const isBrandAuto = slot.type === 'color' || slot.type === 'logo';
    if (!hasText && !hasAsset && !isBrandAuto) {
      unfilledRequiredSlots.push(slot.id);
    }
  }

  const colors = brandTokens?.colors as Record<string, string> | undefined;
  const fonts = brandTokens?.fonts as Record<string, string> | undefined;

  const tracks = template.tracks.map((track, order) => ({
    id: `${projectId}-${track.id}`,
    kind: track.kind,
    name: track.name,
    muted: false,
    locked: false,
    order,
    clips: track.clips.map((clip) => {
      const slotVal = clip.slotId ? slotValues[clip.slotId] : undefined;
      const resolvedColor =
        (clip.colorRole && colors?.[clip.colorRole]) ?? '#FFFFFF';
      const resolvedFont =
        (clip.fontRole && fonts?.[clip.fontRole]) ?? 'Inter';

      const textContent =
        slotVal?.text ??
        clip.defaultText ??
        (clip.slotId && unfilledRequiredSlots.includes(clip.slotId)
          ? `[Missing: ${clip.slotId}]`
          : undefined);

      return {
        id: `${projectId}-${clip.id}`,
        ...(slotVal?.assetId ? { assetId: slotVal.assetId } : {}),
        ...(textContent !== undefined ? { textContent } : {}),
        startFrame: Math.round(clip.startFrame * durationScale),
        durationFrames: Math.max(1, Math.round(clip.durationFrames * durationScale)),
        sourceInUs: 0,
        sourceOutUs: 0,
        speed: 1,
        transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
        audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
        ...(textContent !== undefined
          ? {
              textStyle: {
                fontFamily: resolvedFont,
                fontSize: clip.fontSize,
                fontWeight: 700,
                color: resolvedColor,
                strokeColor: '#000000',
                strokeWidth: 0,
                shadowColor: 'rgba(0,0,0,0.6)',
                shadowBlur: 0,
                align: 'center' as const,
                lineHeight: 1.2,
                letterSpacing: 0,
                maxWidth: 900,
              },
            }
          : {}),
      };
    }),
  }));

  return {
    project: {
      schemaVersion: 2,
      id: projectId,
      name: projectName,
      settings: { width: 1080, height: 1920, fps, sampleRate: 48000 },
      tracks,
      assetsRef: [],
    },
    unfilledRequiredSlots,
  };
}
