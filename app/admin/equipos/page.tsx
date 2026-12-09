import { and, count, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  sanctions,
  teamFormats,
  teamMemberships,
  teams,
  users,
} from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import {
  ADMIN_TEAM_STATUSES,
  TEAM_STATUS_LABELS,
} from "@/lib/team";
import { updateTeamStatus } from "./actions";

export const dynamic = "force-dynamic";

type AdminTeamsPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminTeamsPage({
  searchParams,
}: AdminTeamsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const teamRows = await db.select().from(teams);
  const memberships = await db
    .select({
      teamId: teamMemberships.teamId,
      role: teamMemberships.role,
      userName: users.name,
    })
    .from(teamMemberships)
    .innerJoin(users, eq(teamMemberships.userId, users.id))
    .where(eq(teamMemberships.status, "active"));
  const formatRows = await db
    .select({ teamId: teamFormats.teamId, format: teamFormats.format })
    .from(teamFormats);
  const sanctionCounts = await db
    .select({ teamId: sanctions.targetTeamId, total: count() })
    .from(sanctions)
    .where(and(eq(sanctions.status, "active")))
    .groupBy(sanctions.targetTeamId);

  const formatsByTeam = new Map<string, string[]>();
  for (const row of formatRows) {
    formatsByTeam.set(row.teamId, [
      ...(formatsByTeam.get(row.teamId) ?? []),
      row.format,
    ]);
  }

  const sanctionsByTeam = new Map(
    sanctionCounts.map((row) => [row.teamId, row.total]),
  );

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/admin/usuarios">Usuarios</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/analitica">Analítica</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Equipos.</h1>
      <p className="lead">
        Plantel, formatos, capitán y sanciones activas. Podés cambiar el estado
        del equipo.
      </p>

      {ok ? <p className="success">Estado del equipo actualizado.</p> : null}
      {error ? (
        <p className="error" role="alert">
          No pudimos actualizar el equipo.
        </p>
      ) : null}

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Listado</p>
            <h2>{teamRows.length} equipos</h2>
          </div>
        </div>

        {teamRows.length === 0 ? (
          <p className="muted">Todavía no hay equipos.</p>
        ) : (
          <div className="roster-list">
            {teamRows.map((team) => {
              const roster = memberships.filter(
                (row) => row.teamId === team.id,
              );
              const captain = roster.find((row) => row.role === "captain");

              return (
                <div key={team.id} className="roster-row">
                  <div>
                    <strong>
                      <Link href={`/equipos/${team.slug}`}>{team.name}</Link>
                    </strong>
                    <span>
                      {(formatsByTeam.get(team.id) ?? [team.format]).join(
                        " · ",
                      )}{" "}
                      · {roster.length} jugadores · Capitán:{" "}
                      {captain?.userName ?? "Sin capitán"}
                    </span>
                    <span>
                      {sanctionsByTeam.get(team.id) ?? 0} sanciones activas
                    </span>
                  </div>
                  <span className="role-pill">
                    {TEAM_STATUS_LABELS[team.status] ?? team.status}
                  </span>
                  <form action={updateTeamStatus} className="form compact">
                    <input type="hidden" name="teamId" value={team.id} />
                    <select name="status" defaultValue={team.status}>
                      {ADMIN_TEAM_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {TEAM_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                    <button className="button tiny" type="submit">
                      Guardar
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
