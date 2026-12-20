import type { ProjectSeed } from '@shared/schemas/project-seed';
import type { Clip, TimelineProject } from '@shared/timeline/model';

export function projectFromSeed(seed: ProjectSeed, projectId: string): TimelineProject {
  const videoClips: Clip[] = [];
  const textClips: Clip[] = [];
  let cursorFrame = 0;

  seed.scenes.forEach((sc, idx) => {
    videoClips.push({
      id: `seed-v-${idx + 1}`,
      ...(sc.assetRef ? { assetId: sc.assetRef } : {}),
      startFrame: cursorFrame,
      durationFrames: sc.durationFrames,
      sourceInUs: 0,
      sourceOutUs: 0,
      speed: 1,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
    });

    if (sc.textOverlays.length > 0) {
      textClips.push({
        id: `seed-t-${idx + 1}`,
        textContent: sc.textOverlays.join(' '),
        startFrame: cursorFrame,
        durationFrames: sc.durationFrames,
        sourceInUs: 0,
        sourceOutUs: 0,
        speed: 1,
        transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
        audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
      });
    }

    cursorFrame += sc.durationFrames;
  });

  return {
    schemaVersion: 2,
    id: projectId,
    name: seed.title,
    settings: {
      width: 1080,
      height: 1920,
      fps: seed.fps,
      sampleRate: 48000,
    },
    tracks: [
      {
        id: 'track-video-main',
        kind: 'video',
        name: 'Main Video',
        clips: videoClips,
        muted: false,
        locked: false,
        order: 0,
      },
      {
        id: 'track-text-main',
        kind: 'text',
        name: 'Text Overlays',
        clips: textClips,
        muted: false,
        locked: false,
        order: 1,
      },
    ],
    assetsRef: seed.scenes.map((s) => s.assetRef).filter((a): a is string => Boolean(a)),
  };
}
