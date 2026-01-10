CREATE TABLE `project_pages` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`is_home` integer DEFAULT false NOT NULL,
	`data` text DEFAULT '{"content":[],"root":{}}' NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);

CREATE INDEX `project_pages_projectId_idx` ON `project_pages` (`project_id`);
CREATE UNIQUE INDEX `project_pages_projectId_slug_uq` ON `project_pages` (`project_id`,`slug`);

