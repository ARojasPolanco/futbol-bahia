import { count, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import {
  appeals,
  matchResults,
  matches,
  reports,
  sanctions,
  seasons,
  teams,
  users,
} from "@/db/schema";
import { isAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const [
    [usersCount],
    [teamsCount],
    [matchesCount],
    [reportsCount],
    [disputesCount],
    [sanctionsCount],
    [appealsCount],
    [season],
  ] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(teams),
    db.select({ value: count() }).from(matches),
    db
      .select({ value: count() })
      .from(reports)
      .where(inArray(reports.status, ["open", "responded"])),
    db
      .select({ value: count() })
      .from(matchResults)
      .where(eq(matchResults.status, "disputed")),
    db
      .select({ value: count() })
      .from(sanctions)
      .where(eq(sanctions.status, "active")),
    db
      .select({ value: count() })
      .from(appeals)
      .where(eq(appeals.status, "pending")),
    db
      .select({ name: seasons.name })
      .from(seasons)
      .where(eq(seasons.status, "active"))
      .limit(1),
  ]);

  const metrics = [
    { label: "Jugadores", value: usersCount.value },
    { label: "Equipos", value: teamsCount.value },
    { label: "Partidos", value: matchesCount.value },
    { label: "Reportes abiertos", value: reportsCount.value },
    { label: "Disputas pendientes", value: disputesCount.value },
    { label: "Sanciones activas", value: sanctionsCount.value },
    { label: "Apelaciones pendientes", value: appealsCount.value },
  ];

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/admin/usuarios">Usuarios</Link>
          <Link href="/admin/equipos">Equipos</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
          <Link href="/admin/analitica">Analítica</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Panel.</h1>
      <p className="lead">
        {season?.name
          ? `Temporada activa: ${season.name}.`
          : "No hay temporada activa."}
      </p>

      <section className="panel">
        <p className="eyebrow">Métricas operativas</p>
        <h2>Estado de la liga</h2>
        <div className="stat-grid">
          {metrics.map((metric) => (
            <div key={metric.label} className="stat-card">
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Operación</p>
        <h2>Accesos</h2>
        <div className="admin-links">
          <Link className="button secondary" href="/admin/usuarios">
            Usuarios
          </Link>
          <Link className="button secondary" href="/admin/equipos">
            Equipos
          </Link>
          <Link className="button secondary" href="/admin/reportes">
            Reportes
          </Link>
          <Link className="button secondary" href="/admin/sanciones">
            Sanciones
          </Link>
          <Link className="button secondary" href="/admin/disputas">
            Disputas
          </Link>
          <Link className="button secondary" href="/admin/resultados">
            Resultados
          </Link>
          <Link className="button secondary" href="/admin/canchas">
            Canchas
          </Link>
          <Link className="button secondary" href="/admin/temporada">
            Temporadas
          </Link>
          <Link className="button secondary" href="/admin/auditoria">
            Auditoría
          </Link>
          <Link className="button secondary" href="/admin/analitica">
            Analítica
          </Link>
        </div>
      </section>
    </main>
  );
}
