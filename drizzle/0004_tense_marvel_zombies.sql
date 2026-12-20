CREATE TABLE `asset_folder_items` (
	`asset_id` text NOT NULL,
	`folder_id` text NOT NULL,
	PRIMARY KEY(`asset_id`, `folder_id`),
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`folder_id`) REFERENCES `asset_folders`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `asset_folders` (
	`id` text PRIMARY KEY NOT NULL,
	`parent_id` text,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `asset_usages` (
	`asset_id` text NOT NULL,
	`project_id` text NOT NULL,
	`clip_count` integer DEFAULT 0 NOT NULL,
	`last_seen_at` integer NOT NULL,
	PRIMARY KEY(`asset_id`, `project_id`),
	FOREIGN KEY (`asset_id`) REFERENCES `assets`(`id`) ON UPDATE no action ON DELETE cascade
);
