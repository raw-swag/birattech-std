import type { TimelineProject } from '../timeline/model';

export interface RenderPreset {
  id: 'instagram-reels-1080p' | 'instagram-reels-draft-720p' | 'audio-only-aac';
  name: string;
  width: number;
  height: number;
  fps: number;
  videoCodec: 'libx264' | 'none';
  audioCodec: 'aac';
  crf: number;
  audioBitrate: string;
}

export const RENDER_PRESETS: Record<RenderPreset['id'], RenderPreset> = {
  'instagram-reels-1080p': {
    id: 'instagram-reels-1080p',
    name: 'Instagram Reels 1080x1920 (H.264 + AAC)',
    width: 1080,
    height: 1920,
    fps: 30,
    videoCodec: 'libx264',
    audioCodec: 'aac',
    crf: 18,
    audioBitrate: '192k',
  },
  'instagram-reels-draft-720p': {
    id: 'instagram-reels-draft-720p',
    name: 'Draft Preview 720x1280 (Fast)',
    width: 720,
    height: 1280,
    fps: 30,
    videoCodec: 'libx264',
    audioCodec: 'aac',
    crf: 24,
    audioBitrate: '128k',
  },
  'audio-only-aac': {
    id: 'audio-only-aac',
    name: 'Audio Only (AAC)',
    width: 0,
    height: 0,
    fps: 0,
    videoCodec: 'none',
    audioCodec: 'aac',
    crf: 0,
    audioBitrate: '192k',
  },
};

export interface RenderPlan {
  projectId: string;
  preset: RenderPreset;
  totalFrames: number;
  durationSec: number;
  outputPath: string;
  args: string[];
}

export function computeProjectTotalFrames(project: TimelineProject): number {
  let maxFrame = 0;
  for (const track of project.tracks) {
    for (const clip of track.clips) {
      maxFrame = Math.max(maxFrame, clip.startFrame + clip.durationFrames);
    }
  }
  return maxFrame;
}

export function buildRenderPlan(
  project: TimelineProject,
  presetId: RenderPreset['id'],
  outputPath: string,
): RenderPlan {
  const preset = RENDER_PRESETS[presetId];
  const totalFrames = computeProjectTotalFrames(project);
  const fps = preset.fps || project.settings.fps;
  const durationSec = totalFrames / fps;

  const args: string[] = [
    '-y',
    '-f',
    'lavfi',
    '-i',
    `color=c=#0F172A:s=${preset.width || 1080}x${preset.height || 1920}:r=${fps}:d=${durationSec.toFixed(3)}`,
    '-f',
    'lavfi',
    '-i',
    `anullsrc=r=${project.settings.sampleRate}:cl=stereo`,
    '-t',
    durationSec.toFixed(3),
  ];

  if (preset.videoCodec !== 'none') {
    args.push('-c:v', preset.videoCodec, '-crf', String(preset.crf), '-pix_fmt', 'yuv420p');
  } else {
    args.push('-vn');
  }

  args.push(
    '-c:a',
    preset.audioCodec,
    '-b:a',
    preset.audioBitrate,
    '-movflags',
    '+faststart',
    '-progress',
    'pipe:1',
    outputPath,
  );

  return {
    projectId: project.id,
    preset,
    totalFrames,
    durationSec,
    outputPath,
    args,
  };
}
