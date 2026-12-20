import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  status: text('status').notNull().default('draft'),
  ideaId: text('idea_id'),
  scriptId: text('script_id'),
  templateId: text('template_id'),
  projectFilePath: text('project_file_path').notNull(),
  schemaVersion: integer('schema_version').notNull().default(1),
  durationMs: integer('duration_ms').notNull().default(0),
  width: integer('width').notNull().default(1080),
  height: integer('height').notNull().default(1920),
  fps: integer('fps').notNull().default(30),
  thumbnailAssetId: text('thumbnail_asset_id'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
  deletedAt: integer('deleted_at'),
});

export const projectSnapshots = sqliteTable('project_snapshots', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(),
  filePath: text('file_path').notNull(),
  createdAt: integer('created_at').notNull(),
});
