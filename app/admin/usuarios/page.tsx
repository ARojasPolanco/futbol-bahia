import { and, count, desc, eq, ilike, isNotNull, or } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { sanctions, teamMemberships, teams, users } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { TEAM_ROLE_LABELS } from "@/lib/team";

export const dynamic = "force-dynamic";

type AdminUsersPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { q = "" } = await searchParams;
  const term = q.trim();
  const userRows = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      email: users.email,
      hashtag: users.hashtag,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(
      term
        ? and(
            isNotNull(users.username),
            or(
              ilike(users.name, `%${term}%`),
              ilike(users.username, `%${term}%`),
              ilike(users.email, `%${term}%`),
            ),
          )
        : isNotNull(users.username),
    )
    .orderBy(desc(users.createdAt))
    .limit(100);
  const memberships = await db
    .select({
      userId: teamMemberships.userId,
      role: teamMemberships.role,
      teamName: teams.name,
      teamSlug: teams.slug,
    })
    .from(teamMemberships)
    .innerJoin(teams, eq(teamMemberships.teamId, teams.id))
    .where(eq(teamMemberships.status, "active"));
  const sanctionCounts = await db
    .select({ userId: sanctions.targetUserId, total: count() })
    .from(sanctions)
    .where(eq(sanctions.status, "active"))
    .groupBy(sanctions.targetUserId);
  const membershipByUser = new Map(
    memberships.map((row) => [row.userId, row]),
  );
  const sanctionsByUser = new Map(
    sanctionCounts.map((row) => [row.userId, row.total]),
  );

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/admin/equipos">Equipos</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/analitica">Analítica</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Usuarios.</h1>
      <p className="lead">
        Jugadores registrados, equipo actual y sanciones activas.
      </p>

      <section className="panel">
        <form action="/admin/usuarios" method="get" className="form search-form">
          <label htmlFor="q">Buscar usuario</label>
          <div className="input-row">
            <span aria-hidden="true">@</span>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={term}
              placeholder="nombre, usuario o email"
              autoComplete="off"
            />
          </div>
          <button className="button primary" type="submit">
            Buscar
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Listado</p>
            <h2>{userRows.length} usuarios</h2>
          </div>
        </div>

        {userRows.length === 0 ? (
          <p className="muted">No encontramos usuarios.</p>
        ) : (
          <div className="roster-list">
            {userRows.map((user) => {
              const membership = membershipByUser.get(user.id);
              const totalSanctions = sanctionsByUser.get(user.id) ?? 0;

              return (
                <div key={user.id} className="roster-row">
                  <div>
                    <strong>{user.name ?? "Jugador"}</strong>
                    <span>
                      @{user.username}#{user.hashtag ?? "FUTB"} · {user.email}
                    </span>
                    <span>
                      {membership
                        ? `${membership.teamName} · ${
                            TEAM_ROLE_LABELS[membership.role] ??
                            membership.role
                          }`
                        : "Sin equipo"}
                    </span>
                  </div>
                  <span className="role-pill">
                    {totalSanctions} sanciones
                  </span>
                  <div className="actions">
                    {user.username ? (
                      <Link
                        className="button tiny"
                        href={`/jugadores/${user.username}`}
                      >
                        Perfil
                      </Link>
                    ) : null}
                    <Link
                      className="button tiny secondary"
                      href="/admin/sanciones"
                    >
                      Sancionar
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
