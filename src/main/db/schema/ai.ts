import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const aiProviders = sqliteTable('ai_providers', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(), // llm | stt | tts | image
  adapter: text('adapter').notNull(), // ollama | llamacpp | whispercpp | piper | comfyui | external
  name: text('name').notNull(),
  config: text('config', { mode: 'json' }).notNull(),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
  lastHealthAt: integer('last_health_at'),
  lastHealthOk: integer('last_health_ok', { mode: 'boolean' }),
});

export const aiModels = sqliteTable('ai_models', {
  id: text('id').primaryKey(),
  providerId: text('provider_id')
    .notNull()
    .references(() => aiProviders.id, { onDelete: 'cascade' }),
  modelName: text('model_name').notNull(),
  role: text('role').notNull().default('default'),
  licenseNote: text('license_note').notNull().default(''),
  licenseVerified: integer('license_verified', { mode: 'boolean' }).notNull().default(false),
});

export const aiGenerations = sqliteTable('ai_generations', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(),
  providerId: text('provider_id').notNull(),
  modelName: text('model_name').notNull(),
  promptTemplateKey: text('prompt_template_key').notNull(),
  promptVersion: integer('prompt_version').notNull().default(1),
  inputHash: text('input_hash').notNull(),
  input: text('input', { mode: 'json' }).notNull(),
  output: text('output', { mode: 'json' }).notNull(),
  valid: integer('valid', { mode: 'boolean' }).notNull(),
  validationErrors: text('validation_errors', { mode: 'json' }),
  durationMs: integer('duration_ms').notNull(),
  parentGenerationId: text('parent_generation_id'),
  createdAt: integer('created_at').notNull(),
});

export const promptTemplates = sqliteTable('prompt_templates', {
  id: text('id').primaryKey(),
  key: text('key').notNull(),
  version: integer('version').notNull().default(1),
  kind: text('kind').notNull(),
  body: text('body').notNull(),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at').notNull(),
});
