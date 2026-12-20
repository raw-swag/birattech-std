import { z } from 'zod';
import {
  BrandFactSchema,
  BrandFullSchema,
  BrandPersonaSchema,
  BrandProfileSchema,
  BrandServiceItemSchema,
  ContentPillarSchema,
} from '../schemas/brand';
import {
  BrandColorSchema,
  BrandFontSchema,
  BrandTokensSchema,
  COLOR_ROLES,
  FONT_ROLES,
  HexColorSchema,
} from '../schemas/brand-tokens';
import { defineChannel } from './define';

export const BRAND_CHANNELS = {
  'brand:get': defineChannel({
    name: 'brand:get',
    request: z.object({}),
    response: BrandFullSchema,
  }),
  'brand:updateProfile': defineChannel({
    name: 'brand:updateProfile',
    request: BrandProfileSchema.omit({ id: true, updatedAt: true }),
    response: BrandProfileSchema,
  }),
  'brand:upsertService': defineChannel({
    name: 'brand:upsertService',
    request: BrandServiceItemSchema.omit({ brandId: true }).extend({ id: z.string().optional() }),
    response: BrandServiceItemSchema,
  }),
  'brand:deleteService': defineChannel({
    name: 'brand:deleteService',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:upsertPersona': defineChannel({
    name: 'brand:upsertPersona',
    request: BrandPersonaSchema.omit({ brandId: true }).extend({ id: z.string().optional() }),
    response: BrandPersonaSchema,
  }),
  'brand:deletePersona': defineChannel({
    name: 'brand:deletePersona',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:upsertPillar': defineChannel({
    name: 'brand:upsertPillar',
    request: ContentPillarSchema.omit({ brandId: true }).extend({ id: z.string().optional() }),
    response: ContentPillarSchema,
  }),
  'brand:deletePillar': defineChannel({
    name: 'brand:deletePillar',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:upsertFact': defineChannel({
    name: 'brand:upsertFact',
    request: z.object({
      id: z.string().optional(),
      statement: z.string().trim().min(1).max(500),
      sourceNote: z.string().trim().max(300).default(''),
      category: z.string().trim().max(80).default('general'),
    }),
    response: BrandFactSchema,
  }),
  'brand:approveFact': defineChannel({
    name: 'brand:approveFact',
    request: z.object({
      id: z.string().min(1),
      approved: z.boolean(),
    }),
    response: BrandFactSchema,
  }),
  'brand:deleteFact': defineChannel({
    name: 'brand:deleteFact',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:buildContext': defineChannel({
    name: 'brand:buildContext',
    request: z.object({
      maxChars: z.number().int().min(200).max(20000).default(4000),
    }),
    response: z.object({
      text: z.string(),
      includedFactIds: z.array(z.string()),
      omitted: z.number().int(),
    }),
  }),
  'brand:getTokens': defineChannel({
    name: 'brand:getTokens',
    request: z.object({}),
    response: z.object({
      tokens: BrandTokensSchema,
      colors: z.array(BrandColorSchema),
      fonts: z.array(BrandFontSchema),
    }),
  }),
  'brand:upsertColor': defineChannel({
    name: 'brand:upsertColor',
    request: z.object({
      id: z.string().optional(),
      name: z.string().trim().min(1).max(60),
      hex: HexColorSchema,
      role: z.enum(COLOR_ROLES),
      sort: z.number().int().default(0),
    }),
    response: BrandColorSchema,
  }),
  'brand:deleteColor': defineChannel({
    name: 'brand:deleteColor',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:upsertFont': defineChannel({
    name: 'brand:upsertFont',
    request: z.object({
      id: z.string().optional(),
      role: z.enum(FONT_ROLES),
      family: z.string().trim().min(1).max(120),
      assetId: z.string().nullable().default(null),
    }),
    response: BrandFontSchema,
  }),
  'brand:deleteFont': defineChannel({
    name: 'brand:deleteFont',
    request: z.object({ id: z.string().min(1) }),
    response: z.object({ deleted: z.literal(true) }),
  }),
  'brand:importLogo': defineChannel({
    name: 'brand:importLogo',
    request: z.object({
      fileName: z.string().min(1),
      base64Data: z.string().min(1),
    }),
    response: z.object({
      assetId: z.string(),
      storedPath: z.string(),
    }),
  }),
  'brand:importFont': defineChannel({
    name: 'brand:importFont',
    request: z.object({
      role: z.enum(FONT_ROLES),
      family: z.string().trim().min(1).max(120),
      fileName: z.string().min(1),
      base64Data: z.string().min(1),
      licenseNote: z.string().trim().min(1).max(300),
    }),
    response: BrandFontSchema,
  }),
} as const;
