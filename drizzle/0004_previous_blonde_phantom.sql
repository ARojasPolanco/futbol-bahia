CREATE TABLE "match_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"invited_team_id" uuid NOT NULL,
	"invited_by_user_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "match_player_invites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"match_id" uuid NOT NULL,
	"team_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"invited_by_user_id" uuid NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "matches" ADD COLUMN "is_official" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "match_invites" ADD CONSTRAINT "match_invites_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_invites" ADD CONSTRAINT "match_invites_invited_team_id_teams_id_fk" FOREIGN KEY ("invited_team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_invites" ADD CONSTRAINT "match_invites_invited_by_user_id_users_id_fk" FOREIGN KEY ("invited_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_player_invites" ADD CONSTRAINT "match_player_invites_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_player_invites" ADD CONSTRAINT "match_player_invites_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_player_invites" ADD CONSTRAINT "match_player_invites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_player_invites" ADD CONSTRAINT "match_player_invites_invited_by_user_id_users_id_fk" FOREIGN KEY ("invited_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "match_invites_match_team_unique" ON "match_invites" USING btree ("match_id","invited_team_id");--> statement-breakpoint
CREATE INDEX "match_invites_match_idx" ON "match_invites" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_invites_team_idx" ON "match_invites" USING btree ("invited_team_id");--> statement-breakpoint
CREATE INDEX "match_invites_status_idx" ON "match_invites" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "match_player_invites_match_user_unique" ON "match_player_invites" USING btree ("match_id","user_id");--> statement-breakpoint
CREATE INDEX "match_player_invites_match_idx" ON "match_player_invites" USING btree ("match_id");--> statement-breakpoint
CREATE INDEX "match_player_invites_user_idx" ON "match_player_invites" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "match_player_invites_status_idx" ON "match_player_invites" USING btree ("status");