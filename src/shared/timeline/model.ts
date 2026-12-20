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

export const KEYFRAME_EASINGS = ['linear', 'easeIn', 'easeOut', 'easeInOut', 'hold'] as const;
export type KeyframeEasing = (typeof KEYFRAME_EASINGS)[number];

export const KeyframeSchema = z.object({
  frame: z.number().int().nonnegative(),
  value: z.number(),
  easing: z.enum(KEYFRAME_EASINGS).default('linear'),
});

export type Keyframe = z.infer<typeof KeyframeSchema>;

export const KeyframeTracksSchema = z.object({
  x: z.array(KeyframeSchema).optional(),
  y: z.array(KeyframeSchema).optional(),
  scale: z.array(KeyframeSchema).optional(),
  rotation: z.array(KeyframeSchema).optional(),
  opacity: z.array(KeyframeSchema).optional(),
});

export type KeyframeTracks = z.infer<typeof KeyframeTracksSchema>;

export const TextStyleSchema = z.object({
  fontFamily: z.string().default('Inter'),
  fontSize: z.number().positive().default(56),
  fontWeight: z.number().int().min(100).max(900).default(700),
  color: z.string().default('#FFFFFF'),
  strokeColor: z.string().default('#000000'),
  strokeWidth: z.number().nonnegative().default(0),
  shadowColor: z.string().default('rgba(0,0,0,0.6)'),
  shadowBlur: z.number().nonnegative().default(0),
  backgroundColor: z.string().optional(),
  align: z.enum(['left', 'center', 'right']).default('center'),
  lineHeight: z.number().positive().default(1.2),
  letterSpacing: z.number().default(0),
  maxWidth: z.number().positive().default(900),
});

export type TextStyle = z.infer<typeof TextStyleSchema>;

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
  textStyle: TextStyleSchema.optional(),
  keyframes: KeyframeTracksSchema.optional(),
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
