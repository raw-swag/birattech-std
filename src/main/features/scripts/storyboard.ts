import { ProjectSeedSchema, type ProjectSeed } from '@shared/schemas/project-seed';
import type { ScriptScene } from '@shared/schemas/script';
import { StoryboardSchema, type Storyboard, type StoryboardShot } from '@shared/schemas/storyboard';
import type { Db } from '../../db/client';
import { searchAssets } from '../assets/search';

export function generateStoryboardFromScript(title: string, scenes: ScriptScene[]): Storyboard {
  const shots: StoryboardShot[] = scenes.map((sc, idx) => ({
    id: `shot-${sc.id}`,
    order: idx,
    durationSec: sc.durationSec,
    framing: sc.visualDirection || 'Medium shot (9:16)',
    requiredAssetQuery: sc.visualDirection,
    matchedAssetId: null,
    needsAsset: true,
    textPlacementHint: 'center-safe',
    onScreenText: sc.onScreenText,
    voiceoverText: sc.voiceover,
  }));

  return StoryboardSchema.parse({ title, shots });
}

export function matchShotsToAssets(db: Db, storyboard: Storyboard): Storyboard {
  const shots = storyboard.shots.map((shot) => {
    if (!shot.requiredAssetQuery.trim()) {
      return { ...shot, matchedAssetId: null, needsAsset: true };
    }
    const res = searchAssets(db, { q: shot.requiredAssetQuery, limit: 1 });
    const match = res.assets[0];
    if (match) {
      return { ...shot, matchedAssetId: match.id, needsAsset: false };
    }
    return { ...shot, matchedAssetId: null, needsAsset: true };
  });

  return { ...storyboard, shots };
}

export function buildProjectSeed(storyboard: Storyboard, fps = 30): ProjectSeed {
  const scenes = storyboard.shots.map((shot) => ({
    durationFrames: Math.max(1, Math.round(shot.durationSec * fps)),
    textOverlays: shot.onScreenText ? [shot.onScreenText] : [],
    voiceoverText: shot.voiceoverText,
    ...(shot.matchedAssetId
      ? { assetRef: shot.matchedAssetId }
      : { placeholder: `Needs asset: ${shot.framing}` }),
  }));

  return ProjectSeedSchema.parse({
    title: storyboard.title,
    fps,
    scenes,
  });
}
