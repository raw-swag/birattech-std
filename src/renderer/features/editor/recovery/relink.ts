import type { TimelineProject } from '@shared/timeline/model';

export interface RelinkCandidate {
  oldAssetId: string;
  newAssetId: string;
}

export function relinkMissingMedia(
  project: TimelineProject,
  candidates: RelinkCandidate[],
): { project: TimelineProject; relinkedCount: number } {
  const map = new Map(candidates.map((c) => [c.oldAssetId, c.newAssetId]));
  let relinkedCount = 0;

  const tracks = project.tracks.map((track) => ({
    ...track,
    clips: track.clips.map((clip) => {
      if (!clip.assetId) return clip;
      const replacement = map.get(clip.assetId);
      if (!replacement) return clip;
      relinkedCount++;
      return { ...clip, assetId: replacement };
    }),
  }));

  const assetsRef = project.assetsRef.map((id) => map.get(id) ?? id);

  return {
    project: { ...project, tracks, assetsRef },
    relinkedCount,
  };
}
