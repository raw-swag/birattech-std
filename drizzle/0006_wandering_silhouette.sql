CREATE TABLE `ai_generations` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`provider_id` text NOT NULL,
	`model_name` text NOT NULL,
	`prompt_template_key` text NOT NULL,
	`prompt_version` integer DEFAULT 1 NOT NULL,
	`input_hash` text NOT NULL,
	`input` text NOT NULL,
	`output` text NOT NULL,
	`valid` integer NOT NULL,
	`validation_errors` text,
	`duration_ms` integer NOT NULL,
	`parent_generation_id` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ai_models` (
	`id` text PRIMARY KEY NOT NULL,
	`provider_id` text NOT NULL,
	`model_name` text NOT NULL,
	`role` text DEFAULT 'default' NOT NULL,
	`license_note` text DEFAULT '' NOT NULL,
	`license_verified` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`provider_id`) REFERENCES `ai_providers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `ai_providers` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`adapter` text NOT NULL,
	`name` text NOT NULL,
	`config` text NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`last_health_at` integer,
	`last_health_ok` integer
);
