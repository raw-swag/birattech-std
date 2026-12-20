import type { BrandTokens } from '../../schemas/brand-tokens';
import type { Clip } from '../model';

export interface MotionElement {
  id: string;
  name: string;
  description: string;
  expand: (params: {
    startFrame: number;
    title?: string;
    brandTokens?: Partial<BrandTokens>;
  }) => Clip[];
}

export const MOTION_ELEMENTS: MotionElement[] = [
  {
    id: 'lower-third',
    name: 'Brand Lower Third',
    description: 'Animated title + subtitle bar using brand primary and accent colors.',
    expand: ({ startFrame, title = 'Speaker Name', brandTokens }) => [
      {
        id: `el-lt-${startFrame}`,
        textContent: title,
        startFrame,
        durationFrames: 90,
        sourceInUs: 0,
        sourceOutUs: 0,
        speed: 1,
        transform: { x: 0, y: 520, scale: 1, rotation: 0, opacity: 1 },
        audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
        textStyle: {
          fontFamily: brandTokens?.fonts?.heading ?? 'Inter',
          fontSize: 44,
          fontWeight: 700,
          color: brandTokens?.colors?.text ?? '#FFFFFF',
          strokeColor: '#000000',
          strokeWidth: 0,
          shadowColor: 'rgba(0,0,0,0.6)',
          shadowBlur: 0,
          backgroundColor: brandTokens?.colors?.primary ?? '#0E7490',
          align: 'center',
          lineHeight: 1.2,
          letterSpacing: 0,
          maxWidth: 800,
        },
      },
    ],
  },
  {
    id: 'callout-badge',
    name: 'Callout Badge',
    description: 'Pop-in accent badge for key takeaways.',
    expand: ({ startFrame, title = 'KEY POINT', brandTokens }) => [
      {
        id: `el-cb-${startFrame}`,
        textContent: title,
        startFrame,
        durationFrames: 60,
        sourceInUs: 0,
        sourceOutUs: 0,
        speed: 1,
        transform: { x: 0, y: -420, scale: 1, rotation: 0, opacity: 1 },
        audio: { volume: 1, fadeInFrames: 0, fadeOutFrames: 0 },
        textStyle: {
          fontFamily: brandTokens?.fonts?.accent ?? 'Montserrat',
          fontSize: 40,
          fontWeight: 700,
          color: '#FFFFFF',
          strokeColor: '#000000',
          strokeWidth: 0,
          shadowColor: 'rgba(0,0,0,0.6)',
          shadowBlur: 0,
          backgroundColor: brandTokens?.colors?.accent ?? '#F59E0B',
          align: 'center',
          lineHeight: 1.2,
          letterSpacing: 1,
          maxWidth: 600,
        },
      },
    ],
  },
];
