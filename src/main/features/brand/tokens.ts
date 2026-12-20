import type { BrandColor, BrandFont, BrandTokens, ColorRole } from '@shared/schemas/brand-tokens';

const DEFAULT_COLORS: Record<ColorRole, string> = {
  primary: '#0F2544',
  secondary: '#1E3A5F',
  accent: '#0E7490',
  neutral: '#CBD5E1',
  background: '#F0F6FC',
  text: '#0F172A',
};

export function buildBrandTokens(
  colors: BrandColor[],
  fonts: BrandFont[],
  logo?: { assetId: string; path: string },
): BrandTokens {
  const colorMap: Record<ColorRole, string> = { ...DEFAULT_COLORS };
  for (const c of colors) {
    colorMap[c.role] = c.hex;
  }

  const fontMap = {
    heading: 'Segoe UI',
    body: 'Segoe UI',
    caption: 'Segoe UI',
    accent: 'Segoe UI',
  };
  for (const f of fonts) {
    fontMap[f.role] = f.family;
  }

  return {
    colors: colorMap,
    fonts: fontMap,
    ...(logo ? { logo } : {}),
  };
}
