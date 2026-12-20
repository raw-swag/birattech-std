import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const ideas = sqliteTable('ideas', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  objective: text('objective').notNull(),
  audience: text('audience').notNull(),
  pillarId: text('pillar_id'),
  hook: text('hook').notNull(),
  mainMessage: text('main_message').notNull(),
  durationS: integer('duration_s').notNull(),
  scenes: text('scenes', { mode: 'json' }).notNull(),
  cta: text('cta').notNull(),
  productionRequirements: text('production_requirements', { mode: 'json' }).notNull(),
  priorityScore: real('priority_score').notNull().default(0),
  scoreBreakdown: text('score_breakdown', { mode: 'json' }).notNull(),
  rationale: text('rationale').notNull(),
  evidence: text('evidence', { mode: 'json' }).notNull(),
  status: text('status').notNull().default('suggested'), // suggested|accepted|rejected|edited|produced
  rejectReason: text('reject_reason'),
  generationId: text('generation_id'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});

export const contentCalendarPlans = sqliteTable('content_calendar_plans', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  rangeStart: integer('range_start').notNull(),
  rangeEnd: integer('range_end').notNull(),
  items: text('items', { mode: 'json' }).notNull(),
  generationId: text('generation_id'),
});
