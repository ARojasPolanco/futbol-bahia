import { and, asc, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db } from "@/db";
import {
  auditLogs,
  matchResults,
  matches,
  notifications,
  reports,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import { buildNotificationEmail, sendEmail } from "@/lib/email";

export async function recordAudit(input: {
  actorUserId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  detail?: string | null;
}) {
  await db.insert(auditLogs).values({
    actorUserId: input.actorUserId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    detail: input.detail ?? null,
  });
}

export async function notifyUser(input: {
  userId: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  email?: boolean;
}) {
  const [notification] = await db
    .insert(notifications)
    .values({
      userId: input.userId,
      type: input.type,
      title: input.title,
      body: input.body,
      link: input.link ?? null,
    })
    .returning({ id: notifications.id });

  if (!input.email) {
    return;
  }

  const [user] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  if (!user) {
    return;
  }

  const content = buildNotificationEmail({
    title: input.title,
    body: input.body,
    link: input.link,
  });
  const status = await sendEmail({
    to: user.email,
    subject: content.subject,
    text: content.text,
    html: content.html,
  });

  await db
    .update(notifications)
    .set({
      emailStatus: status,
      emailSentAt: status === "sent" ? new Date() : null,
    })
    .where(eq(notifications.id, notification.id));
}

export async function notifyTeamCaptains(input: {
  teamId: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  email?: boolean;
}) {
  const captains = await db
    .select({ userId: teamMemberships.userId })
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.teamId, input.teamId),
        eq(teamMemberships.status, "active"),
        inArray(teamMemberships.role, ["captain", "subcaptain"]),
      ),
    );

  for (const captain of captains) {
    await notifyUser({ ...input, userId: captain.userId });
  }
}

export async function getUserNotifications(userId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);
}

export async function getUnreadNotificationCount(userId: string) {
  const rows = await db
    .select({ id: notifications.id })
    .from(notifications)
    .where(
      and(
        eq(notifications.userId, userId),
        isNull(notifications.readAt),
      ),
    );

  return rows.length;
}

export async function markNotificationsRead(userId: string) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(eq(notifications.userId, userId));
}

export async function getReportDetails(reportId: string) {
  const reporterUsers = alias(users, "report_reporter");
  const reportedUsers = alias(users, "report_reported");
  const [row] = await db
    .select({
      report: reports,
      reporter: reporterUsers,
      reportedUser: reportedUsers,
      targetTeam: teams,
      match: matches,
      result: matchResults,
    })
    .from(reports)
    .innerJoin(reporterUsers, eq(reports.reporterUserId, reporterUsers.id))
    .leftJoin(
      reportedUsers,
      eq(reports.reportedUserId, reportedUsers.id),
    )
    .leftJoin(teams, eq(reports.reportedTeamId, teams.id))
    .leftJoin(matches, eq(reports.matchId, matches.id))
    .leftJoin(matchResults, eq(matchResults.matchId, matches.id))
    .where(eq(reports.id, reportId))
    .limit(1);

  return row ?? null;
}

export async function getTeamIdsForUser(userId: string) {
  const rows = await db
    .select({ teamId: teamMemberships.teamId })
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, userId),
        eq(teamMemberships.status, "active"),
        inArray(teamMemberships.role, ["captain", "subcaptain"]),
      ),
    );

  return rows.map((row) => row.teamId);
}

export async function getReportsForUser(userId: string, teamIds: string[]) {
  const targetConditions = [eq(reports.reportedUserId, userId)];
  const reportedUsers = alias(users, "my_report_reported");

  if (teamIds.length > 0) {
    targetConditions.push(inArray(reports.reportedTeamId, teamIds));
  }

  return db
    .select({
      report: reports,
      targetTeam: teams,
      reportedUser: reportedUsers,
    })
    .from(reports)
    .leftJoin(teams, eq(reports.reportedTeamId, teams.id))
    .leftJoin(
      reportedUsers,
      eq(reports.reportedUserId, reportedUsers.id),
    )
    .where(
      or(
        eq(reports.reporterUserId, userId),
        ...targetConditions,
      ),
    )
    .orderBy(desc(reports.createdAt));
}

export async function getAdminReports() {
  const reporterUsers = alias(users, "admin_report_reporter");
  const reportedUsers = alias(users, "admin_report_reported");
  return db
    .select({
      report: reports,
      reporter: reporterUsers,
      reportedUser: reportedUsers,
      targetTeam: teams,
    })
    .from(reports)
    .innerJoin(reporterUsers, eq(reports.reporterUserId, reporterUsers.id))
    .leftJoin(
      reportedUsers,
      eq(reports.reportedUserId, reportedUsers.id),
    )
    .leftJoin(teams, eq(reports.reportedTeamId, teams.id))
    .orderBy(asc(reports.status), desc(reports.createdAt));
}

export async function getAdminAuditLogs() {
  return db
    .select({
      log: auditLogs,
      actor: users,
    })
    .from(auditLogs)
    .leftJoin(users, eq(auditLogs.actorUserId, users.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(100);
}
