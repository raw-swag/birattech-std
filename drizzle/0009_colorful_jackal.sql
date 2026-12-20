CREATE TABLE `script_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`script_id` text NOT NULL,
	`version_no` integer NOT NULL,
	`hooks` text NOT NULL,
	`scenes` text NOT NULL,
	`voiceover` text DEFAULT '' NOT NULL,
	`cta` text DEFAULT '' NOT NULL,
	`caption` text DEFAULT '' NOT NULL,
	`hashtags` text NOT NULL,
	`generation_id` text,
	`locked` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`script_id`) REFERENCES `scripts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `scripts` (
	`id` text PRIMARY KEY NOT NULL,
	`idea_id` text,
	`title` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`current_version_id` text,
	`created_at` integer NOT NULL
);
