import { describe, expect, it } from 'vitest';
import { buildBrandTokens } from '@main/features/brand/tokens';
import { validateFontHeader } from '@main/features/fonts/validate';

describe('brand tokens & font validation', () => {
  it('builds BrandTokens with defaults and overrides', () => {
    const tokens = buildBrandTokens(
      [{ id: 'c1', brandId: 'default', name: 'Primary', hex: '#112233', role: 'primary', sort: 0 }],
      [{ id: 'f1', brandId: 'default', role: 'heading', family: 'Inter', assetId: null }],
      { assetId: 'a1', path: '/logo.png' },
    );
    expect(tokens.colors.primary).toBe('#112233');
    expect(tokens.fonts.heading).toBe('Inter');
    expect(tokens.logo?.assetId).toBe('a1');
  });

  it('validates TTF, OTF, and WOFF2 headers and rejects corrupt data', () => {
    expect(validateFontHeader(Buffer.from([0x00, 0x01, 0x00, 0x00, 0x00])).format).toBe('ttf');
    expect(validateFontHeader(Buffer.from('OTTO\x00\x00')).format).toBe('otf');
    expect(validateFontHeader(Buffer.from('wOF2\x00\x00')).format).toBe('woff2');
    expect(validateFontHeader(Buffer.from('BAD!')).valid).toBe(false);
  });
});
