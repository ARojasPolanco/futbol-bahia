import { and, desc, eq, gt } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  invitations,
  teamFormats,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import { InvitePlayerForm } from "@/components/invite-player-form";
import { RegistrationInvite } from "@/components/registration-invite";
import {
  createRegistrationInvite,
  invitePlayer,
  removeMember,
  revokeInvitation,
  setSubcaptain,
} from "./actions";
import {
  TEAM_ROLE_LABELS,
  TEAM_STATUS_LABELS,
  getTeamLimits,
} from "@/lib/team";

export const dynamic = "force-dynamic";

const ROLE_ORDER: Record<string, number> = {
  captain: 0,
  subcaptain: 1,
  player: 2,
};

function formatDate(value: Date): string {
  return value.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default async function TeamPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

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

  if (!membership) {
    return (
      <main className="shell narrow">
        <p className="eyebrow">Mi equipo</p>
        <h1 className="title">Todavía no tenés equipo.</h1>
        <p className="lead">
          Creá tu equipo, elegí el formato y empezá a invitar jugadores.
        </p>
        <div className="actions">
          <Link className="button primary" href="/equipo/crear">
            Crear equipo
          </Link>
          <Link className="button secondary" href="/buscar">
            Buscar jugadores
          </Link>
        </div>
      </main>
    );
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, membership.teamId))
    .limit(1);

  if (!team) {
    redirect("/equipo");
  }

  const formats = await db
    .select({ format: teamFormats.format })
    .from(teamFormats)
    .where(eq(teamFormats.teamId, team.id));

  const roster = await db
    .select({
      membership: teamMemberships,
      user: users,
    })
    .from(teamMemberships)
    .innerJoin(users, eq(teamMemberships.userId, users.id))
    .where(
      and(
        eq(teamMemberships.teamId, team.id),
        eq(teamMemberships.status, "active"),
      ),
    );

  roster.sort(
    (a, b) =>
      (ROLE_ORDER[a.membership.role] ?? 3) -
        (ROLE_ORDER[b.membership.role] ?? 3) ||
      (a.user.name ?? "").localeCompare(b.user.name ?? ""),
  );

  const pendingInvitations = await db
    .select({
      invitation: invitations,
      user: users,
    })
    .from(invitations)
    .leftJoin(users, eq(invitations.recipientUserId, users.id))
    .where(
      and(
        eq(invitations.teamId, team.id),
        eq(invitations.status, "pending"),
        gt(invitations.expiresAt, new Date()),
      ),
    )
    .orderBy(desc(invitations.createdAt));

  const registrationInvite = pendingInvitations.find(
    (row) => row.invitation.type === "registration",
  );
  const sentInvitations = pendingInvitations.filter(
    (row) => row.invitation.type === "team",
  );
  const isCaptain = membership.role === "captain";
  const limits = getTeamLimits(team.format);
  const missing = Math.max(limits.min - roster.length, 0);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/canchas">Canchas</Link>
          <Link href="/buscar">Buscar</Link>
          <Link href="/invitaciones">Invitaciones</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Mi equipo</p>
      <div className="team-header">
        {team.logoUrl ? (
          <img
            className="team-logo"
            src={team.logoUrl}
            alt=""
            width={88}
            height={88}
          />
        ) : (
          <div className="team-logo team-logo-fallback" aria-hidden="true">
            {team.name.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="title">{team.name}</h1>
          <p className="muted">
            {formats.map((row) => row.format).join(" · ") || team.format} ·{" "}
            {team.zone} · {TEAM_STATUS_LABELS[team.status] ?? team.status}
          </p>
          <div className="actions">
            <Link
              className="button secondary"
              href={`/equipos/${team.slug}`}
            >
              Ver perfil público
            </Link>
            {isCaptain ? (
              <Link
                className="button secondary"
                href="/equipo/editar"
              >
                Editar equipo
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Plantel</p>
            <h2>
              {roster.length} de {limits.max} jugadores
            </h2>
          </div>
          <span className="status-pill">
            {TEAM_STATUS_LABELS[team.status] ?? team.status}
          </span>
        </div>

        {missing > 0 ? (
          <p className="notice">
            Faltan {missing} jugadores para que el equipo quede activo en{" "}
            {team.format}.
          </p>
        ) : (
          <p className="success">El equipo cumple el mínimo para jugar.</p>
        )}

        <div className="roster-list">
          {roster.map(({ membership: member, user }) => (
            <div key={member.id} className="roster-row">
              <div className="roster-person">
                {user.image ? (
                  <img
                    className="avatar"
                    src={user.image}
                    alt=""
                    width={40}
                    height={40}
                  />
                ) : (
                  <div className="avatar avatar-fallback" aria-hidden="true">
                    {user.name?.slice(0, 1).toUpperCase() ?? "J"}
                  </div>
                )}
                <div>
                  <strong>{user.name ?? "Jugador"}</strong>
                  <span>
                    @{user.username}#{user.hashtag ?? "FUTB"}
                  </span>
                </div>
              </div>

              <span className="role-pill">
                {TEAM_ROLE_LABELS[member.role] ?? member.role}
              </span>

              {isCaptain && member.role !== "captain" ? (
                <div className="roster-actions">
                  {member.role !== "subcaptain" ? (
                    <form action={setSubcaptain}>
                      <input
                        type="hidden"
                        name="membershipId"
                        value={member.id}
                      />
                      <button className="button tiny" type="submit">
                        Hacer subcapitán
                      </button>
                    </form>
                  ) : null}
                  <form action={removeMember}>
                    <input
                      type="hidden"
                      name="membershipId"
                      value={member.id}
                    />
                    <button className="button tiny danger" type="submit">
                      Quitar
                    </button>
                  </form>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {isCaptain ? (
        <>
          <section className="panel">
            <p className="eyebrow">Invitaciones</p>
            <h2>Sumar jugadores</h2>
            <div className="invite-grid">
              <div>
                <h3>Invitar a un jugador registrado</h3>
                <InvitePlayerForm action={invitePlayer} teamId={team.id} />
              </div>

              <div>
                <h3>Invitar a alguien nuevo</h3>
                <RegistrationInvite
                  action={createRegistrationInvite}
                  teamId={team.id}
                  existingCode={registrationInvite?.invitation.code ?? null}
                />
              </div>
            </div>
          </section>

          {sentInvitations.length > 0 ? (
            <section className="panel">
              <p className="eyebrow">Pendientes</p>
              <h2>Invitaciones enviadas</h2>
              <div className="roster-list">
                {sentInvitations.map(({ invitation, user }) => (
                  <div key={invitation.id} className="roster-row">
                    <div>
                      <strong>{user?.name ?? "Jugador"}</strong>
                      <span>
                        @{user?.username ?? "usuario"}#
                        {user?.hashtag ?? "FUTB"} · vence{" "}
                        {formatDate(invitation.expiresAt)}
                      </span>
                    </div>
                    <form action={revokeInvitation}>
                      <input
                        type="hidden"
                        name="invitationId"
                        value={invitation.id}
                      />
                      <button className="button tiny danger" type="submit">
                        Revocar
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : (
        <section className="panel">
          <p className="notice">
            Solo el capitán puede invitar, quitar o designar subcapitán.
          </p>
        </section>
      )}
    </main>
  );
}
