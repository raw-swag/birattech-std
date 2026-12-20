import { z } from 'zod';

export const TRACK_KINDS = [
  'video',
  'overlay',
  'image',
  'text',
  'subtitle',
  'voiceover',
  'music',
  'sfx',
] as const;

export type TrackKind = (typeof TRACK_KINDS)[number];

export const TransformSchema = z.object({
  x: z.number().default(0),
  y: z.number().default(0),
  scale: z.number().positive().default(1),
  rotation: z.number().default(0),
  opacity: z.number().min(0).max(1).default(1),
});

export const AudioPropsSchema = z.object({
  volume: z.number().min(0).max(2).default(1),
  fadeInFrames: z.number().int().nonnegative().default(0),
  fadeOutFrames: z.number().int().nonnegative().default(0),
});

export const TRANSITION_TYPES = [
  'crossfade',
  'fadeblack',
  'slideleft',
  'slideright',
  'zoomin',
] as const;

export type TransitionType = (typeof TRANSITION_TYPES)[number];

export const TransitionSchema = z.object({
  type: z.enum(TRANSITION_TYPES),
  durationFrames: z.number().int().positive(),
  easing: z.enum(['linear', 'ease-in-out']).default('linear'),
  params: z.record(z.string(), z.unknown()).default({}),
});

export type Transition = z.infer<typeof TransitionSchema>;

export const ClipSchema = z.object({
  id: z.string().min(1),
  assetId: z.string().optional(),
  textContent: z.string().optional(),
  startFrame: z.number().int().nonnegative(),
  durationFrames: z.number().int().positive(),
  sourceInUs: z.number().int().nonnegative().default(0),
  sourceOutUs: z.number().int().nonnegative().default(0),
  speed: z.number().positive().default(1),
  transform: TransformSchema.default({ x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }),
  audio: AudioPropsSchema.default({ volume: 1, fadeInFrames: 0, fadeOutFrames: 0 }),
  transitionOut: TransitionSchema.optional(),
});

export const TrackSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(TRACK_KINDS),
  name: z.string().default('Track'),
  clips: z.array(ClipSchema).default([]),
  muted: z.boolean().default(false),
  solo: z.boolean().optional(),
  locked: z.boolean().default(false),
  order: z.number().int().nonnegative(),
});

export const TimelineProjectSchema = z.object({
  schemaVersion: z.literal(2),
  id: z.string().min(1),
  name: z.string().min(1),
  settings: z.object({
    width: z.number().int().positive().default(1080),
    height: z.number().int().positive().default(1920),
    fps: z.number().int().positive().default(30),
    sampleRate: z.number().int().positive().default(48000),
  }),
  tracks: z.array(TrackSchema).default([]),
  assetsRef: z.array(z.string()).default([]),
});

export type Clip = z.infer<typeof ClipSchema>;
export type Track = z.infer<typeof TrackSchema>;
export type TimelineProject = z.infer<typeof TimelineProjectSchema>;
