CREATE TABLE `city_blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`created_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `city_blocks_slug_unique` ON `city_blocks` (`slug`);
--> statement-breakpoint
CREATE TABLE `city_block_members` (
	`id` text PRIMARY KEY NOT NULL,
	`block_id` text NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`website_url` text NOT NULL,
	`logo_url` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`app_id` text,
	`created_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	FOREIGN KEY (`block_id`) REFERENCES `city_blocks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`app_id`) REFERENCES `registered_blocks`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `city_block_members_block_slug` ON `city_block_members` (`block_id`, `slug`);
