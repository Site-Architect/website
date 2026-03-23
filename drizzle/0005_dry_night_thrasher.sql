ALTER TABLE "projects" ALTER COLUMN "ai_credits" SET DEFAULT 35;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "hosting_by_us" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "hosting_steps" text DEFAULT '[]';