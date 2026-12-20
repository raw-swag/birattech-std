import { describe, expect, it } from 'vitest';
import { TEMPLATE_CATEGORIES } from '@shared/schemas/template';
import { BUILTIN_TEMPLATES } from '@shared/timeline/template/builtins';
import { applyTemplateToProject } from '@shared/timeline/template/apply';

describe('Template system', () => {
  it('provides 10 distinct built-in templates covering all categories', () => {
    expect(BUILTIN_TEMPLATES).toHaveLength(10);
    const categories = new Set(BUILTIN_TEMPLATES.map((t) => t.category));
    expect(categories.size).toBe(TEMPLATE_CATEGORIES.length);

    for (const tpl of BUILTIN_TEMPLATES) {
      const res = applyTemplateToProject({
        projectId: `p-${tpl.id}`,
        projectName: tpl.name,
        template: tpl,
      });
      expect(res.project.tracks.length).toBeGreaterThan(0);
      expect(res.unfilledRequiredSlots.length).toBeGreaterThan(0);
    }
  });

  it('produces different output for the same template with two brand token sets', () => {
    const tpl = BUILTIN_TEMPLATES[0]!;
    const brandA = applyTemplateToProject({
      projectId: 'p-a',
      projectName: 'Brand A',
      template: tpl,
      brandTokens: {
        colors: {
          primary: '#FF0000',
          secondary: '#00FF00',
          accent: '#0000FF',
          neutral: '#888888',
          background: '#000000',
          text: '#FFFFFF',
        },
        fonts: {
          heading: 'Montserrat',
          body: 'Open Sans',
          caption: 'Inter',
          accent: 'Playfair Display',
        },
      },
      slotValues: {
        hookText: { text: 'Stop scrolling!' },
        problemMedia: { assetId: 'asset-1' },
        solutionText: { text: 'Try Biratech' },
      },
    });

    const brandB = applyTemplateToProject({
      projectId: 'p-b',
      projectName: 'Brand B',
      template: tpl,
      brandTokens: {
        colors: {
          primary: '#112233',
          secondary: '#445566',
          accent: '#F59E0B',
          neutral: '#999999',
          background: '#FFFFFF',
          text: '#111111',
        },
        fonts: {
          heading: 'Roboto',
          body: 'Lato',
          caption: 'Inter',
          accent: 'Oswald',
        },
      },
      slotValues: {
        hookText: { text: 'Stop scrolling!' },
        problemMedia: { assetId: 'asset-1' },
        solutionText: { text: 'Try Biratech' },
      },
    });

    expect(brandA.unfilledRequiredSlots).toHaveLength(0);
    expect(brandB.unfilledRequiredSlots).toHaveLength(0);
    const clipA = brandA.project.tracks[1]?.clips[0];
    const clipB = brandB.project.tracks[1]?.clips[0];
    expect(clipA?.textStyle?.color).toBe('#0000FF');
    expect(clipB?.textStyle?.color).toBe('#F59E0B');
    expect(clipA?.textStyle?.fontFamily).toBe('Montserrat');
    expect(clipB?.textStyle?.fontFamily).toBe('Roboto');
  });
});
