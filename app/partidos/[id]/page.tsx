import { and, desc, eq, inArray, isNotNull, ne, or } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  matchApplications,
  matchGuests,
  matchInvites,
  matchPlayerInvites,
  matches,
  teamMemberships,
  teams,
  users,
  venues,
} from "@/db/schema";
import { DisputeResultForm } from "@/components/dispute-result-form";
import { FreeAgentInviteForm } from "@/components/free-agent-invite-form";
import { GuestForm } from "@/components/guest-form";
import { MatchApplicationForm } from "@/components/match-application-form";
import { MatchInviteForm } from "@/components/match-invite-form";
import { RescheduleForm } from "@/components/reschedule-form";
import { ResultForm } from "@/components/result-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  formatMatchDate,
  formatMatchPrice,
  isWithinMatchCutoff,
  MATCH_LEVEL_LABELS,
  MATCH_STATUS_LABELS,
  toDateTimeLocal,
} from "@/lib/match";
import {
  acceptApplication,
  addGuest,
  applyToMatch,
  cancelMatch,
  confirmResult,
  disputeResult,
  inviteFreeAgent,
  rejectApplication,
  rescheduleMatch,
  sendMatchInvite,
  submitResult,
} from "../actions";
import { RESULT_STATUS_LABELS } from "@/lib/result";
import { DISPUTE_RESOLUTION_LABELS } from "@/lib/result";
import { RESULT_VERSION_LABELS } from "@/lib/result";
import { getMatchResult, getResultVersions } from "@/lib/results-service";
import { getSuspendedUserIds } from "@/lib/sanctions-service";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

type MatchPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ warning?: string; error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
  conflict: "El equipo tiene otro partido en ese horario.",
  cutoff: "El partido está a menos de 3 horas.",
  "same-day": "El jugador ya tiene un partido aceptado ese día.",
  "not-free": "El jugador ya no está libre.",
  "result-permission": "No tenés permisos para confirmar ese resultado.",
};

export const dynamic = "force-dynamic";

export default async function MatchPage({
  params,
  searchParams,
}: MatchPageProps) {
  const { id } = await params;
  const { warning, error } = await searchParams;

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

  const result = await getMatchResult(match.id);
  const resultHistory = result
    ? await getResultVersions(match.id)
    : [];

  const directInvites = await db
    .select({
      invite: matchInvites,
      team: teams,
    })
    .from(matchInvites)
    .innerJoin(teams, eq(matchInvites.invitedTeamId, teams.id))
    .where(eq(matchInvites.matchId, match.id))
    .orderBy(desc(matchInvites.createdAt));

  const playerInvites = await db
    .select({
      invite: matchPlayerInvites,
      user: users,
    })
    .from(matchPlayerInvites)
    .innerJoin(users, eq(matchPlayerInvites.userId, users.id))
    .where(eq(matchPlayerInvites.matchId, match.id))
    .orderBy(desc(matchPlayerInvites.createdAt));

  const venueOptions = await db
    .select()
    .from(venues)
    .where(eq(venues.status, "active"));

  const allUsers = await db
    .select()
    .from(users)
    .where(isNotNull(users.username));
  const activeMemberships = await db
    .select({ userId: teamMemberships.userId })
    .from(teamMemberships)
    .where(eq(teamMemberships.status, "active"));
  const memberIds = new Set(
    activeMemberships.map((membership) => membership.userId),
  );
  const freeAgents = allUsers.filter((user) => !memberIds.has(user.id));
  const suspendedFreeAgentIds = await getSuspendedUserIds(
    freeAgents.map((user) => user.id),
  );
  const availableFreeAgents = freeAgents.filter(
    (user) => !suspendedFreeAgentIds.has(user.id),
  );

  const availableTeams = (
    await db
      .select()
      .from(teams)
      .where(
        or(
          eq(teams.status, "active"),
          eq(teams.status, "incomplete"),
        ),
      )
  ).filter(
    (team) =>
      team.id !== creatorTeam.id &&
      team.id !== opponentTeam?.id,
  );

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

  const operatorTeamId =
    membership &&
    (membership.role === "captain" || membership.role === "subcaptain") &&
    (membership.teamId === match.creatorTeamId ||
      membership.teamId === match.opponentTeamId)
      ? membership.teamId
      : null;

  const isCreatorOperator = operatorTeamId === match.creatorTeamId;
  const isAnyOperator = Boolean(operatorTeamId);
  const existingApplication = membership
    ? applications.find(
        (item) => item.application.applicantTeamId === membership.teamId,
      )
    : null;
  const canApply = Boolean(
    session?.user &&
      membership &&
      (membership.role === "captain" || membership.role === "subcapitan") &&
      membership.teamId !== match.creatorTeamId &&
      match.status === "published_open" &&
      !existingApplication &&
      !isWithinMatchCutoff(match.scheduledAt, 3),
  );

  const canSubmitResult = Boolean(
    isAnyOperator &&
      match.status === "confirmed" &&
      match.opponentTeamId &&
      !result &&
      match.scheduledAt <= new Date(),
  );
  const canRespondToResult = Boolean(
    result &&
      result.status === "pending" &&
      operatorTeamId &&
      operatorTeamId !== result.submittedByTeamId,
  );

  const teamIdsForPlayers = [match.creatorTeamId];
  if (match.opponentTeamId) {
    teamIdsForPlayers.push(match.opponentTeamId);
  }
  const resultPlayers = canSubmitResult
    ? await db
        .select({
          id: users.id,
          name: users.name,
          teamId: teamMemberships.teamId,
        })
        .from(teamMemberships)
        .innerJoin(users, eq(teamMemberships.userId, users.id))
        .where(
          and(
            inArray(teamMemberships.teamId, teamIdsForPlayers),
            eq(teamMemberships.status, "active"),
          ),
        )
    : [];
  const suspendedPlayerIds = await getSuspendedUserIds(
    resultPlayers.map((player) => player.id),
  );
  const homePlayers = resultPlayers
    .filter(
      (player) =>
        player.teamId === match.creatorTeamId &&
        !suspendedPlayerIds.has(player.id),
    )
    .map((player) => ({
      id: player.id,
      name: player.name ?? "Jugador",
    }));
  const awayPlayers = resultPlayers
    .filter(
      (player) =>
        player.teamId === match.opponentTeamId &&
        !suspendedPlayerIds.has(player.id),
    )
    .map((player) => ({
      id: player.id,
      name: player.name ?? "Jugador",
    }));
  const pendingDirectInvites = directInvites.filter(
    (item) => item.invite.status === "pending",
  );
  const pendingPlayerInvites = playerInvites.filter(
    (item) =>
      item.invite.teamId === operatorTeamId &&
      item.invite.status === "pending",
  );
  const acceptedFreeAgents = playerInvites.filter(
    (item) => item.invite.status === "accepted",
  );

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <Link className="back-link" href="/partidos">
          Volver a partidos
        </Link>

        <section className="match-hero">
          <div className="match-hero-teams">
            <div>
              <span className="eyebrow">Local</span>
              <strong>{creatorTeam.name}</strong>
            </div>
            <span className="match-hero-vs">vs</span>
            <div>
              <span className="eyebrow">Visitante</span>
              <strong>{opponentTeam?.name ?? "Busca rival"}</strong>
            </div>
          </div>
          <p className="muted">
            {match.format} · {formatMatchDate(match.scheduledAt)} ·{" "}
            {venue.name}
          </p>
          <div className="profile-actions">
            <span className="role-pill">
              {MATCH_STATUS_LABELS[match.status] ?? match.status}
            </span>
            <span className="role-pill">
              {match.isOfficial ? "Oficial" : "Amistoso"}
            </span>
            <span className="role-pill">
              {formatMatchPrice(match.pricePerTeam)} por equipo
            </span>
          </div>
        </section>

      {warning === "duplicate" ? (
        <p className="notice">
          Ya existe otro partido en la misma cancha y horario. Verificá con el
          complejo que te asignaron la cancha correcta.
        </p>
      ) : null}

      {error ? (
        <p className="notice">
          {ERROR_MESSAGES[error] ?? "No pudimos completar la acción."}
        </p>
      ) : null}

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Detalle</p>
            <h2>{MATCH_STATUS_LABELS[match.status] ?? match.status}</h2>
          </div>
          <div className="actions">
            <span className="role-pill">
              {match.isOfficial ? "Oficial" : "Amistoso"}
            </span>
            <span className="role-pill">
              {formatMatchPrice(match.pricePerTeam)} por equipo
            </span>
          </div>
        </div>

        <dl className="detail-grid">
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

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Resultado</p>
            <h2>{result ? "Marcador" : "Cargar resultado"}</h2>
          </div>
          <span className="role-pill">
            {match.isOfficial ? "Oficial" : "Amistoso"}
          </span>
          <Link
            className="button tiny"
            href={`/reportes/crear?partido=${match.id}`}
          >
            Reportar
          </Link>
        </div>

        {result ? (
          <>
            <div className="score-display">
              <strong>{result.homeScore}</strong>
              <span>-</span>
              <strong>{result.awayScore}</strong>
            </div>
            <p className="muted">
              {RESULT_STATUS_LABELS[result.status] ?? result.status}
            </p>

            {result.status === "pending" && canRespondToResult ? (
              <div className="result-actions">
                <form action={confirmResult}>
                  <input
                    type="hidden"
                    name="resultId"
                    value={result.id}
                  />
                  <button className="button primary" type="submit">
                    Aceptar resultado
                  </button>
                </form>
                <DisputeResultForm
                  action={disputeResult}
                  resultId={result.id}
                  evidenceEnabled={isCloudinaryConfigured()}
                />
              </div>
            ) : null}

            {result.status === "pending" && !canRespondToResult ? (
              <p className="muted">
                Esperando confirmación del rival.
              </p>
            ) : null}

            {result.disputeReason ? (
              <p className="notice">{result.disputeReason}</p>
            ) : null}

            {result.status === "disputed" ? (
              <p className="muted">
                Soporte va a revisar la disputa y recalcular la tabla.
              </p>
            ) : null}

            {result.resolution ? (
              <p className="muted">
                {DISPUTE_RESOLUTION_LABELS[result.resolution] ??
                  result.resolution}
                {result.resolutionNote ? ` · ${result.resolutionNote}` : ""}
              </p>
            ) : null}

            {resultHistory.length > 0 ? (
              <div className="version-list">
                <p className="eyebrow">Historial de versiones</p>
                <ul>
                  {resultHistory.map((version) => (
                    <li key={version.id}>
                      <strong>v{version.version}</strong> ·{" "}
                      {version.homeScore} - {version.awayScore} ·{" "}
                      {RESULT_VERSION_LABELS[version.status] ?? version.status}
                      {version.reason ? ` · ${version.reason}` : ""}
                      <span className="muted">
                        {" "}
                        · {version.createdAt.toLocaleDateString("es-AR")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : canSubmitResult ? (
          <ResultForm
            action={submitResult}
            matchId={match.id}
            homeTeamName={creatorTeam.name}
            awayTeamName={opponentTeam?.name ?? "Rival"}
            homePlayers={homePlayers}
            awayPlayers={awayPlayers}
          />
        ) : match.status === "confirmed" ? (
          <p className="muted">
            El resultado se puede cargar cuando termine el partido.
          </p>
        ) : null}

        {!match.isOfficial ? (
          <p className="notice">
            Partido amistoso: el resultado queda registrado, pero no suma a la
            tabla.
          </p>
        ) : null}
      </section>

      {isCreatorOperator ? (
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

      {existingApplication && !isCreatorOperator ? (
        <section className="panel">
          <p className="notice">
            Tu equipo ya se postuló. Estado:{" "}
            {existingApplication.application.status}.
          </p>
        </section>
      ) : null}

      {isCreatorOperator && match.status === "published_open" ? (
        <section className="panel">
          <p className="eyebrow">Invitación directa</p>
          <h2>Invitar a un equipo</h2>
          <MatchInviteForm
            action={sendMatchInvite}
            matchId={match.id}
            teams={availableTeams.map((team) => ({
              id: team.id,
              name: team.name,
              zone: team.zone,
              format: team.format,
            }))}
          />

          {pendingDirectInvites.length > 0 ? (
            <div className="roster-list">
              {pendingDirectInvites.map(({ invite, team }) => (
                <div key={invite.id} className="roster-row">
                  <strong>{team.name}</strong>
                  <span className="role-pill">Invitación pendiente</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {isAnyOperator ? (
        <section className="panel">
          <p className="eyebrow">Jugadores libres</p>
          <h2>Invitaciones</h2>
          <FreeAgentInviteForm
            action={inviteFreeAgent}
            matchId={match.id}
            freeAgents={availableFreeAgents.map((agent) => ({
              id: agent.id,
              name: agent.name ?? "Jugador",
              username: agent.username ?? "jugador",
              hashtag: agent.hashtag,
              positions: agent.positions,
            }))}
          />

          {pendingPlayerInvites.length > 0 ? (
            <div className="roster-list">
              {pendingPlayerInvites.map(({ invite, user }) => (
                <div key={invite.id} className="roster-row">
                  <strong>{user.name ?? "Jugador"}</strong>
                  <span>
                    @{user.username}#{user.hashtag ?? "FUTB"}
                  </span>
                  <span className="role-pill">Pendiente</span>
                </div>
              ))}
            </div>
          ) : null}

          {acceptedFreeAgents.length > 0 ? (
            <div className="roster-list">
              {acceptedFreeAgents.map(({ invite, user }) => (
                <div key={invite.id} className="roster-row">
                  <strong>{user.name ?? "Jugador"}</strong>
                  <span>
                    @{user.username}#{user.hashtag ?? "FUTB"}
                  </span>
                  <span className="role-pill">Confirmado</span>
                </div>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      {isCreatorOperator ? (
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

      {isAnyOperator && match.status !== "cancelled" ? (
        <section className="panel">
          <p className="eyebrow">Reprogramar</p>
          <h2>Cambiar fecha, cancha o turno</h2>
          <RescheduleForm
            action={rescheduleMatch}
            matchId={match.id}
            venues={venueOptions.map((option) => ({
              id: option.id,
              name: option.name,
              zone: option.zone,
            }))}
            defaultScheduledAt={toDateTimeLocal(match.scheduledAt)}
            defaultVenueId={match.venueId}
            defaultCourtLabel={match.courtLabel ?? ""}
            isConfirmed={match.status === "confirmed"}
          />
        </section>
      ) : null}

      {isCreatorOperator && match.status !== "cancelled" ? (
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
      <SiteFooter />
    </>
  );
}
