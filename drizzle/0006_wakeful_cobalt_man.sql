CREATE TABLE `project_descriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`description` text,
	`files` text DEFAULT '[]',
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `project_descriptions_projectId_uq` ON `project_descriptions` (`project_id`);--> statement-breakpoint
CREATE TABLE `prompt_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`page_id` text NOT NULL,
	`user_id` text NOT NULL,
	`message` text NOT NULL,
	`input_tokens` integer NOT NULL,
	`output_tokens` integer NOT NULL,
	`credits_used` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`page_id`) REFERENCES `project_pages`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `prompt_logs_pageId_idx` ON `prompt_logs` (`page_id`);--> statement-breakpoint
CREATE INDEX `prompt_logs_userId_idx` ON `prompt_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `prompt_logs_createdAt_idx` ON `prompt_logs` (`created_at`);--> statement-breakpoint
CREATE TABLE `submission_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`user_id` text NOT NULL,
	`action` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `submission_logs_projectId_idx` ON `submission_logs` (`project_id`);--> statement-breakpoint
CREATE INDEX `submission_logs_userId_idx` ON `submission_logs` (`user_id`);--> statement-breakpoint
CREATE INDEX `submission_logs_createdAt_idx` ON `submission_logs` (`created_at`);--> statement-breakpoint
DROP TABLE `design_logs`;--> statement-breakpoint
ALTER TABLE `projects` ADD `submitted` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `user` ADD `max_projects` integer DEFAULT 2 NOT NULL;