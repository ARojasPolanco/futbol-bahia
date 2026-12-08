ALTER TABLE "match_results" ADD COLUMN "dispute_evidence_url" text;--> statement-breakpoint
ALTER TABLE "match_results" ADD COLUMN "resolution" text;--> statement-breakpoint
ALTER TABLE "match_results" ADD COLUMN "resolution_note" text;--> statement-breakpoint
ALTER TABLE "match_results" ADD COLUMN "resolved_by" uuid;--> statement-breakpoint
ALTER TABLE "match_results" ADD COLUMN "resolved_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "match_results" ADD CONSTRAINT "match_results_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;