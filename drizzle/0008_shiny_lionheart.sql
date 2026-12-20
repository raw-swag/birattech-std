CREATE TABLE `content_calendar_plans` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`range_start` integer NOT NULL,
	`range_end` integer NOT NULL,
	`items` text NOT NULL,
	`generation_id` text
);
--> statement-breakpoint
CREATE TABLE `ideas` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`objective` text NOT NULL,
	`audience` text NOT NULL,
	`pillar_id` text,
	`hook` text NOT NULL,
	`main_message` text NOT NULL,
	`duration_s` integer NOT NULL,
	`scenes` text NOT NULL,
	`cta` text NOT NULL,
	`production_requirements` text NOT NULL,
	`priority_score` real DEFAULT 0 NOT NULL,
	`score_breakdown` text NOT NULL,
	`rationale` text NOT NULL,
	`evidence` text NOT NULL,
	`status` text DEFAULT 'suggested' NOT NULL,
	`reject_reason` text,
	`generation_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
