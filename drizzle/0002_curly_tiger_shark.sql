CREATE TABLE `brand_facts` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`statement` text NOT NULL,
	`source_note` text DEFAULT '' NOT NULL,
	`approved` integer DEFAULT false NOT NULL,
	`approved_at` integer,
	`category` text DEFAULT 'general' NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `brand_personas` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`pains` text NOT NULL,
	`goals` text NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `brand_profile` (
	`id` text PRIMARY KEY NOT NULL,
	`company_name` text DEFAULT 'Biratech' NOT NULL,
	`website` text DEFAULT '' NOT NULL,
	`logo_asset_id` text,
	`voice` text DEFAULT '' NOT NULL,
	`writing_style` text DEFAULT '' NOT NULL,
	`target_audience` text DEFAULT '' NOT NULL,
	`cta_preferences` text NOT NULL,
	`prohibited_claims` text NOT NULL,
	`prohibited_visual_styles` text NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `brand_services` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`sort` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `content_pillars` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`share_target_pct` real,
	`sort` integer DEFAULT 0 NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brand_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
