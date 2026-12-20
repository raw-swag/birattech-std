import { z } from 'zod';

export const COLOR_ROLES = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'background',
  'text',
] as const;

export type ColorRole = (typeof COLOR_ROLES)[number];

export const FONT_ROLES = ['heading', 'body', 'caption', 'accent'] as const;
export type FontRole = (typeof FONT_ROLES)[number];

export function normalizeHex(input: string): string {
  const trimmed = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(trimmed)) {
    const expanded = trimmed
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) {
    return `#${trimmed.toUpperCase()}`;
  }
  throw new Error(`Invalid hex color: "${input}"`);
}

function hexToRgb(hex: string): [number, number, number] {
  const norm = normalizeHex(hex).slice(1);
  return [
    parseInt(norm.slice(0, 2), 16),
    parseInt(norm.slice(2, 4), 16),
    parseInt(norm.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export const HexColorSchema = z
  .string()
  .trim()
  .refine(
    (v) => {
      try {
        normalizeHex(v);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid 3- or 6-digit hex color' },
  )
  .transform((v) => normalizeHex(v));

export const BrandColorSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  name: z.string().trim().min(1).max(60),
  hex: HexColorSchema,
  role: z.enum(COLOR_ROLES),
  sort: z.number().int().default(0),
});

export const BrandFontSchema = z.object({
  id: z.string(),
  brandId: z.string().default('default'),
  role: z.enum(FONT_ROLES),
  family: z.string().trim().min(1).max(120),
  assetId: z.string().nullable().default(null),
});

export const BrandTokensSchema = z.object({
  colors: z.record(z.enum(COLOR_ROLES), z.string()),
  fonts: z.object({
    heading: z.string(),
    body: z.string(),
    caption: z.string(),
    accent: z.string(),
  }),
  logo: z
    .object({
      assetId: z.string(),
      path: z.string(),
    })
    .optional(),
});

export type BrandColor = z.infer<typeof BrandColorSchema>;
export type BrandFont = z.infer<typeof BrandFontSchema>;
export type BrandTokens = z.infer<typeof BrandTokensSchema>;
