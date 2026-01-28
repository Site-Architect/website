ALTER TABLE "user" ALTER COLUMN "two_factor_enabled" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "user" DROP COLUMN "two_factor_secret";--> statement-breakpoint
ALTER TABLE "user" DROP COLUMN "two_factor_backup_codes";