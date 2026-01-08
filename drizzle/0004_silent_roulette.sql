CREATE TABLE `project_collaborators` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`user_email` text NOT NULL,
	`added_by` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `project_collaborators_projectId_idx` ON `project_collaborators` (`project_id`);--> statement-breakpoint
CREATE INDEX `project_collaborators_userEmail_idx` ON `project_collaborators` (`user_email`);--> statement-breakpoint
CREATE TABLE `project_invites` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text NOT NULL,
	`inviter_email` text NOT NULL,
	`invitee_email` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`token` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`accepted_at` integer,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `project_invites_token_unique` ON `project_invites` (`token`);--> statement-breakpoint
CREATE INDEX `project_invites_projectId_idx` ON `project_invites` (`project_id`);--> statement-breakpoint
CREATE INDEX `project_invites_inviteeEmail_idx` ON `project_invites` (`invitee_email`);--> statement-breakpoint
CREATE INDEX `project_invites_token_idx` ON `project_invites` (`token`);--> statement-breakpoint
ALTER TABLE `projects` ADD `stored_designs` text DEFAULT '[]';