CREATE TABLE "match_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"applicant_team_id" uuid NOT NULL,
	"applicant_user_id" uuid NOT NULL,
	"message" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "match_guests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"team_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_team_id" uuid NOT NULL,
	"creator_user_id" uuid NOT NULL,
	"opponent_team_id" uuid,
	"venue_id" uuid NOT NULL,
	"venue_name_snapshot" text NOT NULL,
	"court_label" text,
	"format" text NOT NULL,
	"scheduled_at" timestamp with time zone NOT NULL,
	"duration_minutes" integer DEFAULT 60 NOT NULL,
	"price_per_team" integer DEFAULT 0 NOT NULL,
	"level" text DEFAULT 'intermedio' NOT NULL,
	"gender" text DEFAULT 'mixto' NOT NULL,
	"visibility" text DEFAULT 'open' NOT NULL,
	"status" text DEFAULT 'published_open' NOT NULL,
	"booking_declared" boolean DEFAULT true NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "venues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"zone" text NOT NULL,
	"formats" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"phone" text,
	"maps_url" text,
	"reference_price" integer,
	"booking_instructions" text,
	"status" text DEFAULT 'active' NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "match_applications" ADD CONSTRAINT "match_applications_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_applications" ADD CONSTRAINT "match_applications_applicant_team_id_teams_id_fk" FOREIGN KEY ("applicant_team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_applications" ADD CONSTRAINT "match_applications_applicant_user_id_users_id_fk" FOREIGN KEY ("applicant_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_guests" ADD CONSTRAINT "match_guests_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_guests" ADD CONSTRAINT "match_guests_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_guests" ADD CONSTRAINT "match_guests_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_creator_team_id_teams_id_fk" FOREIGN KEY ("creator_team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_creator_user_id_users_id_fk" FOREIGN KEY ("creator_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_opponent_team_id_teams_id_fk" FOREIGN KEY ("opponent_team_id") REFERENCES "public"."teams"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "public"."venues"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venues" ADD CONSTRAINT "venues_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "match_applications_match_team_unique" ON "match_applications" USING btree ("match_id","applicant_team_id");--> statement-breakpoint
CREATE INDEX "match_applications_match_idx" ON "match_applications" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_applications_status_idx" ON "match_applications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "match_guests_match_idx" ON "match_guests" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_guests_team_idx" ON "match_guests" USING btree ("team_id");--> statement-breakpoint
CREATE INDEX "matches_status_idx" ON "matches" USING btree ("status");--> statement-breakpoint
CREATE INDEX "matches_scheduled_idx" ON "matches" USING btree ("scheduled_at");--> statement-breakpoint
CREATE INDEX "matches_creator_team_idx" ON "matches" USING btree ("creator_team_id");--> statement-breakpoint
CREATE INDEX "matches_opponent_team_idx" ON "matches" USING btree ("opponent_team_id");--> statement-breakpoint
CREATE INDEX "matches_venue_idx" ON "matches" USING btree ("venue_id");--> statement-breakpoint
CREATE INDEX "venues_zone_idx" ON "venues" USING btree ("zone");--> statement-breakpoint
CREATE INDEX "venues_status_idx" ON "venues" USING btree ("status");