import { and, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  matchApplications,
  matchGuests,
  matches,
  teamMemberships,
  teams,
  users,
  venues,
} from "@/db/schema";
import { GuestForm } from "@/components/guest-form";
import { MatchApplicationForm } from "@/components/match-application-form";
import {
  formatMatchDate,
  formatMatchPrice,
  isWithinMatchCutoff,
  MATCH_LEVEL_LABELS,
  MATCH_STATUS_LABELS,
} from "@/lib/match";
import {
  acceptApplication,
  addGuest,
  applyToMatch,
  cancelMatch,
  rejectApplication,
} from "../actions";

type MatchPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ warning?: string }>;
};

export const dynamic = "force-dynamic";

export default async function MatchPage({
  params,
  searchParams,
}: MatchPageProps) {
  const { id } = await params;
  const { warning } = await searchParams;

  const [row] = await db
    .select({
      match: matches,
      creatorTeam: teams,
      venue: venues,
    })
    .from(matches)
    .innerJoin(teams, eq(matches.creatorTeamId, teams.id))
    .innerJoin(venues, eq(matches.venueId, venues.id))
    .where(eq(matches.id, id))
    .limit(1);

  if (!row) {
    notFound();
  }

  const { match, creatorTeam, venue } = row;
  const opponentTeam = match.opponentTeamId
    ? (
        await db
          .select()
          .from(teams)
          .where(eq(teams.id, match.opponentTeamId))
          .limit(1)
      )[0] ?? null
    : null;

  const applications = await db
    .select({
      application: matchApplications,
      team: teams,
      user: users,
    })
    .from(matchApplications)
    .innerJoin(teams, eq(matchApplications.applicantTeamId, teams.id))
    .innerJoin(users, eq(matchApplications.applicantUserId, users.id))
    .where(eq(matchApplications.matchId, match.id))
    .orderBy(desc(matchApplications.createdAt));

  const guests = await db
    .select()
    .from(matchGuests)
    .where(eq(matchGuests.matchId, match.id));

  const session = await auth();
  const [membership] = session?.user
    ? await db
        .select()
        .from(teamMemberships)
        .where(
          and(
            eq(teamMemberships.userId, session.user.id),
            eq(teamMemberships.status, "active"),
          ),
        )
        .limit(1)
    : [];

  const isOperator = Boolean(
    membership &&
      (membership.role === "captain" || membership.role === "subcaptain") &&
      membership.teamId === match.creatorTeamId,
  );
  const existingApplication = membership
    ? applications.find(
        (item) => item.application.applicantTeamId === membership.teamId,
      )
    : null;
  const canApply = Boolean(
    session?.user &&
      membership &&
      (membership.role === "captain" || membership.role === "subcaptain") &&
      membership.teamId !== match.creatorTeamId &&
      match.status === "published_open" &&
      !existingApplication &&
      !isWithinMatchCutoff(match.scheduledAt, 3),
  );

  return (
    <main className="shell">
      <Link className="back-link" href="/partidos">
        Volver a partidos
      </Link>

      <p className="eyebrow">Partido</p>
      <h1 className="title">
        {creatorTeam.name}
        {opponentTeam ? ` vs ${opponentTeam.name}` : " busca rival"}
      </h1>
      <p className="lead">
        {match.format} · {formatMatchDate(match.scheduledAt)} · {venue.name}
      </p>

      {warning === "duplicate" ? (
        <p className="notice">
          Ya existe otro partido en la misma cancha y horario. Verificá con el
          complejo que te asignaron la cancha correcta.
        </p>
      ) : null}

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Detalle</p>
            <h2>{MATCH_STATUS_LABELS[match.status] ?? match.status}</h2>
          </div>
          <span className="role-pill">
            {formatMatchPrice(match.pricePerTeam)} por equipo
          </span>
        </div>

        <dl className="details">
          <div>
            <dt>Cancha</dt>
            <dd>
              <Link href="/canchas">{venue.name}</Link> ·{" "}
              {match.courtLabel ?? "Sin turno indicado"}
            </dd>
          </div>
          <div>
            <dt>Nivel y categoría</dt>
            <dd>
              {MATCH_LEVEL_LABELS[match.level] ?? match.level} · {match.gender}
            </dd>
          </div>
          <div>
            <dt>Equipo local</dt>
            <dd>
              <Link href={`/equipos/${creatorTeam.slug}`}>
                {creatorTeam.name}
              </Link>
            </dd>
          </div>
          {opponentTeam ? (
            <div>
              <dt>Equipo visitante</dt>
              <dd>
                <Link href={`/equipos/${opponentTeam.slug}`}>
                  {opponentTeam.name}
                </Link>
              </dd>
            </div>
          ) : null}
          <div>
            <dt>Notas</dt>
            <dd>{match.notes ?? "Sin notas"}</dd>
          </div>
        </dl>
      </section>

      {isOperator ? (
        <section className="panel">
          <p className="eyebrow">Postulaciones</p>
          <h2>{applications.length} equipos interesados</h2>

          {applications.length === 0 ? (
            <p className="muted">Todavía no se postuló ningún equipo.</p>
          ) : (
            <div className="roster-list">
              {applications.map(({ application, team, user }) => (
                <div key={application.id} className="roster-row">
                  <div>
                    <strong>{team.name}</strong>
                    <span>
                      {application.message ?? "Sin mensaje"} ·{" "}
                      {user.name ?? "Capitán"}
                    </span>
                  </div>
                  <span className="role-pill">{application.status}</span>
                  {application.status === "pending" &&
                  match.status === "published_open" ? (
                    <div className="roster-actions">
                      <form action={acceptApplication}>
                        <input
                          type="hidden"
                          name="applicationId"
                          value={application.id}
                        />
                        <button className="button tiny" type="submit">
                          Aceptar
                        </button>
                      </form>
                      <form action={rejectApplication}>
                        <input
                          type="hidden"
                          name="applicationId"
                          value={application.id}
                        />
                        <button className="button tiny danger" type="submit">
                          Rechazar
                        </button>
                      </form>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {canApply ? (
        <section className="panel">
          <p className="eyebrow">Postular mi equipo</p>
          <MatchApplicationForm action={applyToMatch} matchId={match.id} />
        </section>
      ) : null}

      {existingApplication && !isOperator ? (
        <section className="panel">
          <p className="notice">
            Tu equipo ya se postuló. Estado: {existingApplication.application.status}.
          </p>
        </section>
      ) : null}

      {isOperator ? (
        <section className="panel">
          <p className="eyebrow">Invitados</p>
          <h2>{guests.length} de 3</h2>
          <div className="roster-list">
            {guests.map((guest) => (
              <div key={guest.id} className="roster-row">
                <strong>{guest.name}</strong>
                <span className="role-pill">Invitado</span>
              </div>
            ))}
          </div>
          {match.status !== "cancelled" ? (
            <GuestForm action={addGuest} matchId={match.id} />
          ) : null}
        </section>
      ) : null}

      {isOperator && match.status !== "cancelled" ? (
        <section className="panel">
          <form action={cancelMatch}>
            <input type="hidden" name="matchId" value={match.id} />
            <button className="button secondary" type="submit">
              Cancelar partido
            </button>
          </form>
        </section>
      ) : null}
    </main>
  );
}
