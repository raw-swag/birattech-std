import { describe, expect, it } from 'vitest';
import { MOTION_ELEMENTS } from '@shared/timeline/elements/library';

describe('Motion graphic elements', () => {
  it('expands elements into brand-aware timeline clips', () => {
    const lowerThird = MOTION_ELEMENTS.find((e) => e.id === 'lower-third')!;
    const clips = lowerThird.expand({
      startFrame: 30,
      title: 'Jane Doe',
      brandTokens: {
        colors: {
          primary: '#123456',
          secondary: '#654321',
          accent: '#F59E0B',
          neutral: '#999999',
          background: '#000000',
          text: '#FFFFFF',
        },
        fonts: {
          heading: 'Montserrat',
          body: 'Inter',
          caption: 'Inter',
          accent: 'Oswald',
        },
      },
    });

    expect(clips).toHaveLength(1);
    expect(clips[0]?.startFrame).toBe(30);
    expect(clips[0]?.textContent).toBe('Jane Doe');
    expect(clips[0]?.textStyle?.backgroundColor).toBe('#123456');
  });
});
