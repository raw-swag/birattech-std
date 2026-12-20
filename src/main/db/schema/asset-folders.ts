import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { assets } from './assets';

export const assetFolders = sqliteTable('asset_folders', {
  id: text('id').primaryKey(),
  parentId: text('parent_id'),
  name: text('name').notNull(),
});

export const assetFolderItems = sqliteTable(
  'asset_folder_items',
  {
    assetId: text('asset_id')
      .notNull()
      .references(() => assets.id, { onDelete: 'cascade' }),
    folderId: text('folder_id')
      .notNull()
      .references(() => assetFolders.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.assetId, table.folderId] })],
);

export const assetUsages = sqliteTable(
  'asset_usages',
  {
    assetId: text('asset_id')
      .notNull()
      .references(() => assets.id, { onDelete: 'cascade' }),
    projectId: text('project_id').notNull(),
    clipCount: integer('clip_count').notNull().default(0),
    lastSeenAt: integer('last_seen_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.assetId, table.projectId] })],
);
