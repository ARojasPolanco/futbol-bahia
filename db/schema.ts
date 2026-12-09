import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    provider: text("provider").notNull().default("google"),
    providerAccountId: text("provider_account_id").notNull(),
    email: text("email").notNull(),
    name: text("name"),
    image: text("image"),
    username: text("username"),
    hashtag: text("hashtag").default("FUTB"),
    birthdate: date("birthdate"),
    foot: text("foot"),
    positions: jsonb("positions").$type<string[]>().default([]).notNull(),
    playFormat: text("play_format"),
    level: text("level"),
    zone: text("zone"),
    availability: text("availability"),
    bio: text("bio"),
    profilePhotoUrl: text("profile_photo_url"),
    status: text("status").notNull().default("active"),
    termsAcceptedAt: timestamp("terms_accepted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    uniqueIndex("users_username_unique").on(table.username),
    uniqueIndex("users_provider_account_unique").on(
      table.provider,
      table.providerAccountId,
    ),
  ],
);

export const teams = pgTable(
  "teams",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    logoUrl: text("logo_url"),
    format: text("format").notNull(),
    zone: text("zone").notNull(),
    status: text("status").notNull().default("incomplete"),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("teams_slug_unique").on(table.slug),
    index("teams_created_by_idx").on(table.createdBy),
  ],
);

export const teamMemberships = pgTable(
  "team_memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("player"),
    status: text("status").notNull().default("active"),
    joinedAt: timestamp("joined_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    leftAt: timestamp("left_at", { withTimezone: true }),
  },
  (table) => [
    index("team_memberships_team_idx").on(table.teamId),
    index("team_memberships_user_idx").on(table.userId),
    index("team_memberships_status_idx").on(table.status),
  ],
);

export const teamFormats = pgTable(
  "team_formats",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    format: text("format").notNull(),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("team_formats_team_format_unique").on(
      table.teamId,
      table.format,
    ),
    index("team_formats_team_idx").on(table.teamId),
    index("team_formats_format_idx").on(table.format),
  ],
);

export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    type: text("type").notNull().default("team"),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    inviterId: uuid("inviter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientUserId: uuid("recipient_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    status: text("status").notNull().default("pending"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("invitations_code_unique").on(table.code),
    index("invitations_team_idx").on(table.teamId),
    index("invitations_recipient_idx").on(table.recipientUserId),
    index("invitations_status_idx").on(table.status),
  ],
);

export const venues = pgTable(
  "venues",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    address: text("address").notNull(),
    zone: text("zone").notNull(),
    formats: jsonb("formats").$type<string[]>().default([]).notNull(),
    phone: text("phone"),
    mapsUrl: text("maps_url"),
    referencePrice: integer("reference_price"),
    bookingInstructions: text("booking_instructions"),
    status: text("status").notNull().default("active"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("venues_zone_idx").on(table.zone),
    index("venues_status_idx").on(table.status),
  ],
);

export const seasons = pgTable(
  "seasons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("draft"),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("seasons_status_idx").on(table.status),
    index("seasons_dates_idx").on(table.startsAt, table.endsAt),
  ],
);

export const matches = pgTable(
  "matches",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seasonId: uuid("season_id").references(() => seasons.id, {
      onDelete: "set null",
    }),
    creatorTeamId: uuid("creator_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    creatorUserId: uuid("creator_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    opponentTeamId: uuid("opponent_team_id").references(() => teams.id, {
      onDelete: "set null",
    }),
    venueId: uuid("venue_id")
      .notNull()
      .references(() => venues.id, { onDelete: "restrict" }),
    venueNameSnapshot: text("venue_name_snapshot").notNull(),
    courtLabel: text("court_label"),
    format: text("format").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(60),
    pricePerTeam: integer("price_per_team").notNull().default(0),
    level: text("level").notNull().default("intermedio"),
    gender: text("gender").notNull().default("mixto"),
    visibility: text("visibility").notNull().default("open"),
    status: text("status").notNull().default("published_open"),
    isOfficial: boolean("is_official").notNull().default(false),
    bookingDeclared: boolean("booking_declared").notNull().default(true),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("matches_status_idx").on(table.status),
    index("matches_scheduled_idx").on(table.scheduledAt),
    index("matches_season_idx").on(table.seasonId),
    index("matches_creator_team_idx").on(table.creatorTeamId),
    index("matches_opponent_team_idx").on(table.opponentTeamId),
    index("matches_venue_idx").on(table.venueId),
  ],
);

export const matchApplications = pgTable(
  "match_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    applicantTeamId: uuid("applicant_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    applicantUserId: uuid("applicant_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    message: text("message"),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("match_applications_match_team_unique").on(
      table.matchId,
      table.applicantTeamId,
    ),
    index("match_applications_match_idx").on(table.matchId),
    index("match_applications_status_idx").on(table.status),
  ],
);

export const matchGuests = pgTable(
  "match_guests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("match_guests_match_idx").on(table.matchId),
    index("match_guests_team_idx").on(table.teamId),
  ],
);

export const matchInvites = pgTable(
  "match_invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    invitedTeamId: uuid("invited_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    invitedByUserId: uuid("invited_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("match_invites_match_team_unique").on(
      table.matchId,
      table.invitedTeamId,
    ),
    index("match_invites_match_idx").on(table.matchId),
    index("match_invites_team_idx").on(table.invitedTeamId),
    index("match_invites_status_idx").on(table.status),
  ],
);

export const matchPlayerInvites = pgTable(
  "match_player_invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    invitedByUserId: uuid("invited_by_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("match_player_invites_match_user_unique").on(
      table.matchId,
      table.userId,
    ),
    index("match_player_invites_match_idx").on(table.matchId),
    index("match_player_invites_user_idx").on(table.userId),
    index("match_player_invites_status_idx").on(table.status),
  ],
);

export const matchResults = pgTable(
  "match_results",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    submittedBy: uuid("submitted_by")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    submittedByTeamId: uuid("submitted_by_team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    homeScore: integer("home_score").notNull(),
    awayScore: integer("away_score").notNull(),
    status: text("status").notNull().default("pending"),
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    disputeReason: text("dispute_reason"),
    disputeEvidenceUrl: text("dispute_evidence_url"),
    resolution: text("resolution"),
    resolutionNote: text("resolution_note"),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("match_results_match_unique").on(table.matchId),
    index("match_results_status_idx").on(table.status),
  ],
);

export const matchEvents = pgTable(
  "match_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    playerId: uuid("player_id").references(() => users.id, {
      onDelete: "set null",
    }),
    type: text("type").notNull().default("goal"),
    minute: integer("minute"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("match_events_match_idx").on(table.matchId),
    index("match_events_player_idx").on(table.playerId),
    index("match_events_team_idx").on(table.teamId),
    index("match_events_type_idx").on(table.type),
  ],
);

export const matchPlayers = pgTable(
  "match_players",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("match_players_match_user_unique").on(
      table.matchId,
      table.userId,
    ),
    index("match_players_match_idx").on(table.matchId),
    index("match_players_team_idx").on(table.teamId),
    index("match_players_user_idx").on(table.userId),
  ],
);

export const resultVersions = pgTable(
  "result_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    matchId: uuid("match_id")
      .notNull()
      .references(() => matches.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    homeScore: integer("home_score").notNull(),
    awayScore: integer("away_score").notNull(),
    status: text("status").notNull(),
    reason: text("reason"),
    changedBy: uuid("changed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("result_versions_match_version_unique").on(
      table.matchId,
      table.version,
    ),
    index("result_versions_match_idx").on(table.matchId),
  ],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reporterUserId: uuid("reporter_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reportedUserId: uuid("reported_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reportedTeamId: uuid("reported_team_id").references(() => teams.id, {
      onDelete: "set null",
    }),
    matchId: uuid("match_id").references(() => matches.id, {
      onDelete: "set null",
    }),
    category: text("category").notNull(),
    reason: text("reason").notNull(),
    evidenceUrl: text("evidence_url"),
    status: text("status").notNull().default("open"),
    responseText: text("response_text"),
    responseAt: timestamp("response_at", { withTimezone: true }),
    resolutionNote: text("resolution_note"),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("reports_reporter_idx").on(table.reporterUserId),
    index("reports_reported_user_idx").on(table.reportedUserId),
    index("reports_reported_team_idx").on(table.reportedTeamId),
    index("reports_status_idx").on(table.status),
    index("reports_created_idx").on(table.createdAt),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id"),
    detail: text("detail"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("audit_logs_actor_idx").on(table.actorUserId),
    index("audit_logs_created_idx").on(table.createdAt),
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    link: text("link"),
    emailStatus: text("email_status"),
    emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("notifications_user_idx").on(table.userId),
    index("notifications_read_idx").on(table.readAt),
    index("notifications_created_idx").on(table.createdAt),
  ],
);

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("analytics_events_name_idx").on(table.name),
    index("analytics_events_created_idx").on(table.createdAt),
    index("analytics_events_user_idx").on(table.userId),
  ],
);

export const pointEntries = pgTable(
  "point_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seasonId: uuid("season_id")
      .notNull()
      .references(() => seasons.id, { onDelete: "cascade" }),
    matchId: uuid("match_id").references(() => matches.id, {
      onDelete: "cascade",
    }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    format: text("format").notNull().default("F5"),
    type: text("type").notNull().default("match"),
    points: integer("points").notNull(),
    goalsFor: integer("goals_for").notNull().default(0),
    goalsAgainst: integer("goals_against").notNull().default(0),
    status: text("status").notNull().default("active"),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("point_entries_match_team_type_unique").on(
      table.matchId,
      table.teamId,
      table.type,
    ),
    index("point_entries_season_idx").on(table.seasonId),
    index("point_entries_season_format_idx").on(
      table.seasonId,
      table.format,
    ),
    index("point_entries_team_idx").on(table.teamId),
    index("point_entries_status_idx").on(table.status),
  ],
);

export const sanctions = pgTable(
  "sanctions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reportId: uuid("report_id").references(() => reports.id, {
      onDelete: "set null",
    }),
    targetUserId: uuid("target_user_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    targetTeamId: uuid("target_team_id").references(() => teams.id, {
      onDelete: "cascade",
    }),
    type: text("type").notNull(),
    reason: text("reason").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    status: text("status").notNull().default("active"),
    pointsDeducted: integer("points_deducted").notNull().default(0),
    format: text("format"),
    seasonId: uuid("season_id").references(() => seasons.id, {
      onDelete: "set null",
    }),
    pointEntryId: uuid("point_entry_id").references(() => pointEntries.id, {
      onDelete: "set null",
    }),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("sanctions_target_user_idx").on(table.targetUserId),
    index("sanctions_target_team_idx").on(table.targetTeamId),
    index("sanctions_status_idx").on(table.status),
    index("sanctions_created_idx").on(table.createdAt),
  ],
);

export const appeals = pgTable(
  "appeals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sanctionId: uuid("sanction_id")
      .notNull()
      .references(() => sanctions.id, { onDelete: "cascade" }),
    appellantUserId: uuid("appellant_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: text("reason").notNull(),
    status: text("status").notNull().default("pending"),
    resolutionNote: text("resolution_note"),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("appeals_sanction_idx").on(table.sanctionId),
    index("appeals_appellant_idx").on(table.appellantUserId),
    index("appeals_status_idx").on(table.status),
  ],
);

export const seasonAwards = pgTable(
  "season_awards",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seasonId: uuid("season_id")
      .notNull()
      .references(() => seasons.id, { onDelete: "cascade" }),
    format: text("format").notNull(),
    position: integer("position").notNull(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    teamName: text("team_name").notNull(),
    teamSlug: text("team_slug").notNull(),
    played: integer("played").notNull(),
    points: integer("points").notNull(),
    goalDifference: integer("goal_difference").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("season_awards_season_format_position_unique").on(
      table.seasonId,
      table.format,
      table.position,
    ),
    index("season_awards_season_idx").on(table.seasonId),
    index("season_awards_team_idx").on(table.teamId),
  ],
);
