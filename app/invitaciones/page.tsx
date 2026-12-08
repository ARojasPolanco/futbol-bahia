import { and, eq, gt, ne } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  invitations,
  matchInvites,
  matchPlayerInvites,
  matches,
  teamMemberships,
  teams,
  users,
  venues,
} from "@/db/schema";
import { acceptInvitation, rejectInvitation } from "../equipo/actions";
import {
  acceptFreeAgentInvite,
  acceptMatchInvite,
  declineFreeAgentInvite,
  declineMatchInvite,
} from "../partidos/actions";

export const dynamic = "force-dynamic";

type InvitationsPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "La invitación no es válida o ya fue usada.",
  expired: "La invitación venció.",
  full: "El equipo ya no tiene cupo disponible.",
  conflict: "El equipo ya tiene otro partido en ese horario.",
  cutoff: "El partido está a menos de 3 horas.",
  "same-day": "Ya tenés un partido aceptado ese día.",
  "not-free": "Ya no estás libre: pertenecés a un equipo.",
  suspended:
    "Tenés una suspensión activa y no podés aceptar invitaciones.",
};

function formatDate(value: Date): string {
  return value.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default async function InvitationsPage({
  searchParams,
}: InvitationsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const { error } = await searchParams;
  const pendingInvitations = await db
    .select({
      invitation: invitations,
      team: teams,
      inviter: users,
    })
    .from(invitations)
    .innerJoin(teams, eq(invitations.teamId, teams.id))
    .innerJoin(users, eq(invitations.inviterId, users.id))
    .where(
      and(
        eq(invitations.recipientUserId, session.user.id),
        eq(invitations.type, "team"),
        eq(invitations.status, "pending"),
        gt(invitations.expiresAt, new Date()),
      ),
    );

  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, session.user.id),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  const directMatchInvites = membership
    ? await db
        .select({
          invite: matchInvites,
          match: matches,
          creatorTeam: teams,
          venue: venues,
        })
        .from(matchInvites)
        .innerJoin(matches, eq(matchInvites.matchId, matches.id))
        .innerJoin(teams, eq(matches.creatorTeamId, teams.id))
        .innerJoin(venues, eq(matches.venueId, venues.id))
        .where(
          and(
            eq(matchInvites.invitedTeamId, membership.teamId),
            eq(matchInvites.status, "pending"),
            eq(matches.status, "published_open"),
            gt(matches.scheduledAt, new Date()),
          ),
        )
    : [];

  const freeAgentInvites = await db
    .select({
      invite: matchPlayerInvites,
      match: matches,
      team: teams,
      venue: venues,
    })
    .from(matchPlayerInvites)
    .innerJoin(matches, eq(matchPlayerInvites.matchId, matches.id))
    .innerJoin(teams, eq(matchPlayerInvites.teamId, teams.id))
    .innerJoin(venues, eq(matches.venueId, venues.id))
    .where(
      and(
        eq(matchPlayerInvites.userId, session.user.id),
        eq(matchPlayerInvites.status, "pending"),
        ne(matches.status, "cancelled"),
        gt(matches.scheduledAt, new Date()),
      ),
    );

  return (
    <main className="shell narrow">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/buscar">Buscar</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Invitaciones</p>
      <h1 className="title">Invitaciones pendientes.</h1>
      <p className="lead">
        Cuando un capitán te invita, la aceptación te suma al plantel.
      </p>

      {error ? (
        <p className="notice">
          {ERROR_MESSAGES[error] ?? "No pudimos procesar la invitación."}
        </p>
      ) : null}

      {pendingInvitations.length === 0 ? (
        <section className="panel">
          <p className="muted">No tenés invitaciones de equipo pendientes.</p>
        </section>
      ) : (
        <section className="invitation-list">
          {pendingInvitations.map(({ invitation, team, inviter }) => (
            <article key={invitation.id} className="panel invitation-card">
              <div>
                <p className="eyebrow">Invitación de equipo</p>
                <h2>{team.name}</h2>
                <p className="muted">
                  {team.format} · {team.zone}
                </p>
                <p className="muted">
                  Te invitó {inviter.name ?? "un capitán"} · vence{" "}
                  {formatDate(invitation.expiresAt)}
                </p>
              </div>

              <div className="actions">
                <form action={acceptInvitation}>
                  <input
                    type="hidden"
                    name="invitationId"
                    value={invitation.id}
                  />
                  <button className="button primary" type="submit">
                    Aceptar
                  </button>
                </form>
                <form action={rejectInvitation}>
                  <input
                    type="hidden"
                    name="invitationId"
                    value={invitation.id}
                  />
                  <button className="button secondary" type="submit">
                    Rechazar
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      )}

      {directMatchInvites.length > 0 ? (
        <section className="invitation-list">
          {directMatchInvites.map(({ invite, match, creatorTeam, venue }) => (
            <article key={invite.id} className="panel invitation-card">
              <div>
                <p className="eyebrow">Invitación a partido</p>
                <h2>{creatorTeam.name} te invita a jugar</h2>
                <p className="muted">
                  {match.format} · {formatDate(match.scheduledAt)} ·{" "}
                  {venue.name}
                </p>
                <p className="muted">
                  {venue.zone} · {match.courtLabel ?? "Turno a confirmar"}
                </p>
              </div>

              <div className="actions">
                <form action={acceptMatchInvite}>
                  <input type="hidden" name="inviteId" value={invite.id} />
                  <button className="button primary" type="submit">
                    Aceptar partido
                  </button>
                </form>
                <form action={declineMatchInvite}>
                  <input type="hidden" name="inviteId" value={invite.id} />
                  <button className="button secondary" type="submit">
                    Rechazar
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      ) : null}

      {freeAgentInvites.length > 0 ? (
        <section className="invitation-list">
          {freeAgentInvites.map(({ invite, match, team, venue }) => (
            <article key={invite.id} className="panel invitation-card">
              <div>
                <p className="eyebrow">Invitación como jugador libre</p>
                <h2>{team.name} te suma al partido</h2>
                <p className="muted">
                  {match.format} · {formatDate(match.scheduledAt)} ·{" "}
                  {venue.name}
                </p>
                <p className="muted">
                  {venue.zone} · {match.courtLabel ?? "Turno a confirmar"}
                </p>
              </div>

              <div className="actions">
                <form action={acceptFreeAgentInvite}>
                  <input type="hidden" name="inviteId" value={invite.id} />
                  <button className="button primary" type="submit">
                    Aceptar
                  </button>
                </form>
                <form action={declineFreeAgentInvite}>
                  <input type="hidden" name="inviteId" value={invite.id} />
                  <button className="button secondary" type="submit">
                    Rechazar
                  </button>
                </form>
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}
