CREATE TABLE `registered_blocks` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`website_url` text NOT NULL,
	`icon_url` text,
	`category` text DEFAULT 'other' NOT NULL,
	`tags` text,
	`accent_color` text,
	`integration_level` text DEFAULT 'website' NOT NULL,
	`connected_protocols` text DEFAULT '[]' NOT NULL,
	`submitted_by_user_id` text,
	`owner_user_id` text,
	`owner_email` text,
	`owner_name` text,
	`claim_token` text,
	`claimed_at` integer,
	`status` text DEFAULT 'published' NOT NULL,
	`featured_at` integer,
	`created_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	`updated_at` integer DEFAULT (strftime('%s', 'now')) NOT NULL,
	FOREIGN KEY (`submitted_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `registered_blocks_slug_unique` ON `registered_blocks` (`slug`);