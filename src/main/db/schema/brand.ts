import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const brandProfile = sqliteTable('brand_profile', {
  id: text('id').primaryKey(),
  companyName: text('company_name').notNull().default('Biratech'),
  website: text('website').notNull().default(''),
  logoAssetId: text('logo_asset_id'),
  voice: text('voice').notNull().default(''),
  writingStyle: text('writing_style').notNull().default(''),
  targetAudience: text('target_audience').notNull().default(''),
  ctaPreferences: text('cta_preferences', { mode: 'json' }).notNull(),
  prohibitedClaims: text('prohibited_claims', { mode: 'json' }).notNull(),
  prohibitedVisualStyles: text('prohibited_visual_styles', { mode: 'json' }).notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const brandServices = sqliteTable('brand_services', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  sort: integer('sort').notNull().default(0),
});

export const brandPersonas = sqliteTable('brand_personas', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  pains: text('pains', { mode: 'json' }).notNull(),
  goals: text('goals', { mode: 'json' }).notNull(),
});

export const contentPillars = sqliteTable('content_pillars', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  shareTargetPct: real('share_target_pct'),
  sort: integer('sort').notNull().default(0),
  archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
});

export const brandFacts = sqliteTable('brand_facts', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  statement: text('statement').notNull(),
  sourceNote: text('source_note').notNull().default(''),
  approved: integer('approved', { mode: 'boolean' }).notNull().default(false),
  approvedAt: integer('approved_at'),
  category: text('category').notNull().default('general'),
});

export const brandColors = sqliteTable('brand_colors', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  hex: text('hex').notNull(),
  role: text('role').notNull(),
  sort: integer('sort').notNull().default(0),
});

export const brandFonts = sqliteTable('brand_fonts', {
  id: text('id').primaryKey(),
  brandId: text('brand_id')
    .notNull()
    .references(() => brandProfile.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  family: text('family').notNull(),
  assetId: text('asset_id'),
});
