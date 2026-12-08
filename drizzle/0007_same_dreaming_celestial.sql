CREATE TABLE "season_awards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"season_id" uuid NOT NULL,
	"format" text NOT NULL,
	"position" integer NOT NULL,
	"team_id" uuid NOT NULL,
	"team_name" text NOT NULL,
	"team_slug" text NOT NULL,
	"played" integer NOT NULL,
	"points" integer NOT NULL,
	"goal_difference" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "season_awards" ADD CONSTRAINT "season_awards_season_id_seasons_id_fk" FOREIGN KEY ("season_id") REFERENCES "public"."seasons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "season_awards" ADD CONSTRAINT "season_awards_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "season_awards_season_format_position_unique" ON "season_awards" USING btree ("season_id","format","position");--> statement-breakpoint
CREATE INDEX "season_awards_season_idx" ON "season_awards" USING btree ("season_id");--> statement-breakpoint
CREATE INDEX "season_awards_team_idx" ON "season_awards" USING btree ("team_id");