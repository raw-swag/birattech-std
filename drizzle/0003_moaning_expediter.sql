CREATE TABLE `assets` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`display_name` text NOT NULL,
	`stored_path` text NOT NULL,
	`original_path` text,
	`storage_mode` text DEFAULT 'copied' NOT NULL,
	`mime` text NOT NULL,
	`size_bytes` integer NOT NULL,
	`sha256` text NOT NULL,
	`width` integer,
	`height` integer,
	`duration_ms` integer,
	`fps` real,
	`codec` text,
	`has_audio` integer,
	`meta` text NOT NULL,
	`source` text DEFAULT 'imported' NOT NULL,
	`source_ref` text,
	`license_note` text,
	`created_at` integer NOT NULL,
	`deleted_at` integer
);
--> statement-breakpoint
CREATE TABLE `brand_colors` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`name` text NOT NULL,
	`hex` text NOT NULL,
	`role` text NOT NULL,
	`sort` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `brand_fonts` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`role` text NOT NULL,
	`family` text NOT NULL,
	`asset_id` text,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
