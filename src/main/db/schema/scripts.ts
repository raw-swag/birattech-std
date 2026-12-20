import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const scripts = sqliteTable('scripts', {
  id: text('id').primaryKey(),
  ideaId: text('idea_id'),
  title: text('title').notNull(),
  status: text('status').notNull().default('draft'),
  currentVersionId: text('current_version_id'),
  createdAt: integer('created_at').notNull(),
});

export const scriptVersions = sqliteTable('script_versions', {
  id: text('id').primaryKey(),
  scriptId: text('script_id')
    .notNull()
    .references(() => scripts.id, { onDelete: 'cascade' }),
  versionNo: integer('version_no').notNull(),
  hooks: text('hooks', { mode: 'json' }).notNull(),
  scenes: text('scenes', { mode: 'json' }).notNull(),
  voiceover: text('voiceover').notNull().default(''),
  cta: text('cta').notNull().default(''),
  caption: text('caption').notNull().default(''),
  hashtags: text('hashtags', { mode: 'json' }).notNull(),
  generationId: text('generation_id'),
  locked: integer('locked', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at').notNull(),
});
