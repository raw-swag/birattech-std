import { TemplateSchema, type TemplateDefinition } from '../../schemas/template';

const RAW_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'tpl-hook-problem-solution',
    name: 'Hook -> Problem -> Solution',
    category: 'hook-problem-solution',
    description: 'Fast 3-beat narrative with bold hook title, problem B-roll, and solution CTA.',
    fps: 30,
    slots: [
      { id: 'hookText', type: 'text', label: 'Hook Headline', required: true, fontRole: 'heading' },
      { id: 'problemMedia', type: 'media', label: 'Problem Clip', required: true },
      { id: 'solutionText', type: 'text', label: 'Solution Summary', required: true, fontRole: 'body' },
    ],
    tracks: [
      {
        id: 't-video',
        kind: 'video',
        name: 'Main Video',
        clips: [
          { id: 'c-prob', slotId: 'problemMedia', startFrame: 0, durationFrames: 150, fontSize: 48 },
        ],
      },
      {
        id: 't-text',
        kind: 'text',
        name: 'Headlines',
        clips: [
          { id: 'c-hook', slotId: 'hookText', startFrame: 0, durationFrames: 60, colorRole: 'accent', fontRole: 'heading', fontSize: 68 },
          { id: 'c-sol', slotId: 'solutionText', startFrame: 90, durationFrames: 60, colorRole: 'primary', fontRole: 'body', fontSize: 52 },
        ],
      },
    ],
    variants: [
      { id: 'fast', name: 'Fast 5s', fps: 30, durationScale: 1 },
      { id: 'extended', name: 'Extended 10s', fps: 30, durationScale: 2 },
    ],
  },
  {
    id: 'tpl-product-showcase',
    name: 'Product Showcase',
    category: 'product-showcase',
    description: 'Hero product reveal with 3 feature callouts and brand accent.',
    fps: 30,
    slots: [
      { id: 'heroMedia', type: 'media', label: 'Hero Product Shot', required: true },
      { id: 'feature1', type: 'text', label: 'Feature 1', required: true, fontRole: 'heading' },
      { id: 'feature2', type: 'text', label: 'Feature 2', required: false, fontRole: 'body' },
    ],
    tracks: [
      {
        id: 't-video',
        kind: 'video',
        name: 'Product Video',
        clips: [{ id: 'c-hero', slotId: 'heroMedia', startFrame: 0, durationFrames: 180, fontSize: 48 }],
      },
      {
        id: 't-text',
        kind: 'text',
        name: 'Callouts',
        clips: [
          { id: 'c-f1', slotId: 'feature1', startFrame: 15, durationFrames: 75, colorRole: 'primary', fontRole: 'heading', fontSize: 60 },
          { id: 'c-f2', slotId: 'feature2', startFrame: 95, durationFrames: 75, colorRole: 'secondary', fontRole: 'body', fontSize: 48 },
        ],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 6s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-tutorial-steps',
    name: '3-Step Tutorial',
    category: 'tutorial-steps',
    description: 'Numbered step-by-step walkthrough with clear captioning.',
    fps: 30,
    slots: [
      { id: 'step1', type: 'text', label: 'Step 1', required: true, fontRole: 'heading' },
      { id: 'step2', type: 'text', label: 'Step 2', required: true, fontRole: 'heading' },
      { id: 'step3', type: 'text', label: 'Step 3', required: true, fontRole: 'heading' },
    ],
    tracks: [
      {
        id: 't-text',
        kind: 'text',
        name: 'Steps',
        clips: [
          { id: 'c-s1', slotId: 'step1', startFrame: 0, durationFrames: 60, colorRole: 'primary', fontRole: 'heading', fontSize: 56 },
          { id: 'c-s2', slotId: 'step2', startFrame: 60, durationFrames: 60, colorRole: 'accent', fontRole: 'heading', fontSize: 56 },
          { id: 'c-s3', slotId: 'step3', startFrame: 120, durationFrames: 60, colorRole: 'secondary', fontRole: 'heading', fontSize: 56 },
        ],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 6s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-before-after',
    name: 'Before & After',
    category: 'before-after',
    description: 'Two-part transformation reveal.',
    fps: 30,
    slots: [
      { id: 'beforeMedia', type: 'media', label: 'Before Clip', required: true },
      { id: 'afterMedia', type: 'media', label: 'After Clip', required: true },
    ],
    tracks: [
      {
        id: 't-video',
        kind: 'video',
        name: 'Transformation',
        clips: [
          { id: 'c-bef', slotId: 'beforeMedia', startFrame: 0, durationFrames: 75, fontSize: 48 },
          { id: 'c-aft', slotId: 'afterMedia', startFrame: 75, durationFrames: 105, fontSize: 48 },
        ],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 6s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-listicle',
    name: 'Top 3 Listicle',
    category: 'listicle',
    description: 'Rapid-fire 3-item countdown with punchy typography.',
    fps: 30,
    slots: [
      { id: 'item1', type: 'text', label: 'Item 1', required: true, fontRole: 'heading' },
      { id: 'item2', type: 'text', label: 'Item 2', required: true, fontRole: 'heading' },
    ],
    tracks: [
      {
        id: 't-text',
        kind: 'text',
        name: 'List Items',
        clips: [
          { id: 'c-i1', slotId: 'item1', startFrame: 0, durationFrames: 45, colorRole: 'accent', fontRole: 'heading', fontSize: 64 },
          { id: 'c-i2', slotId: 'item2', startFrame: 45, durationFrames: 45, colorRole: 'primary', fontRole: 'heading', fontSize: 64 },
        ],
      },
    ],
    variants: [{ id: 'snappy', name: 'Snappy 3s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-testimonial',
    name: 'Customer Testimonial',
    category: 'testimonial',
    description: 'Quote-first social proof with talking-head video.',
    fps: 30,
    slots: [
      { id: 'quoteText', type: 'text', label: 'Customer Quote', required: true, fontRole: 'body' },
      { id: 'speakerMedia', type: 'media', label: 'Speaker Video', required: true },
    ],
    tracks: [
      {
        id: 't-video',
        kind: 'video',
        name: 'Speaker',
        clips: [{ id: 'c-spk', slotId: 'speakerMedia', startFrame: 0, durationFrames: 150, fontSize: 44 }],
      },
      {
        id: 't-text',
        kind: 'text',
        name: 'Quote',
        clips: [{ id: 'c-q', slotId: 'quoteText', startFrame: 10, durationFrames: 130, colorRole: 'text', fontRole: 'body', fontSize: 44 }],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 5s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-behind-the-scenes',
    name: 'Behind the Scenes',
    category: 'behind-the-scenes',
    description: 'Raw process montage with subtle captioning.',
    fps: 30,
    slots: [{ id: 'btsMedia', type: 'media', label: 'BTS Clip', required: true }],
    tracks: [
      {
        id: 't-video',
        kind: 'video',
        name: 'BTS',
        clips: [{ id: 'c-bts', slotId: 'btsMedia', startFrame: 0, durationFrames: 120, fontSize: 44 }],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 4s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-announcement',
    name: 'Big Announcement',
    category: 'announcement',
    description: 'High-contrast headline drop for launches and events.',
    fps: 30,
    slots: [{ id: 'headline', type: 'text', label: 'Announcement', required: true, fontRole: 'heading' }],
    tracks: [
      {
        id: 't-text',
        kind: 'text',
        name: 'Headline',
        clips: [{ id: 'c-ann', slotId: 'headline', startFrame: 0, durationFrames: 90, colorRole: 'accent', fontRole: 'heading', fontSize: 72 }],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 3s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-comparison',
    name: 'This vs That',
    category: 'comparison',
    description: 'Side-by-side comparison of two options.',
    fps: 30,
    slots: [
      { id: 'optionA', type: 'text', label: 'Option A', required: true, fontRole: 'heading' },
      { id: 'optionB', type: 'text', label: 'Option B', required: true, fontRole: 'heading' },
    ],
    tracks: [
      {
        id: 't-text',
        kind: 'text',
        name: 'Options',
        clips: [
          { id: 'c-a', slotId: 'optionA', startFrame: 0, durationFrames: 60, colorRole: 'primary', fontRole: 'heading', fontSize: 54 },
          { id: 'c-b', slotId: 'optionB', startFrame: 60, durationFrames: 60, colorRole: 'secondary', fontRole: 'heading', fontSize: 54 },
        ],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 4s', fps: 30, durationScale: 1 }],
  },
  {
    id: 'tpl-story-recap',
    name: 'Story Recap',
    category: 'story-recap',
    description: 'Chronological recap with title and closing takeaway.',
    fps: 30,
    slots: [{ id: 'recapTitle', type: 'text', label: 'Recap Title', required: true, fontRole: 'heading' }],
    tracks: [
      {
        id: 't-text',
        kind: 'text',
        name: 'Recap',
        clips: [{ id: 'c-rec', slotId: 'recapTitle', startFrame: 0, durationFrames: 120, colorRole: 'primary', fontRole: 'heading', fontSize: 58 }],
      },
    ],
    variants: [{ id: 'standard', name: 'Standard 4s', fps: 30, durationScale: 1 }],
  },
];

export const BUILTIN_TEMPLATES: TemplateDefinition[] = RAW_TEMPLATES.map((t) =>
  TemplateSchema.parse(t),
);
