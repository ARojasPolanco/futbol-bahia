import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { REPORT_CATEGORIES, REPORT_STATUS_LABELS } from "@/lib/reports";
import {
  getReportsForUser,
  getTeamIdsForUser,
} from "@/lib/reports-service";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const teamIds = await getTeamIdsForUser(session.user.id);
  const rows = await getReportsForUser(session.user.id, teamIds);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/notificaciones">Notificaciones</Link>
          <Link href="/reportes">Reportes</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Reportes</p>
      <h1 className="title">Mis reportes.</h1>
      <p className="lead">
        Acá ves los reportes que hiciste y los que recibiste. Solo las partes
        y soporte pueden acceder.
      </p>

      {rows.length === 0 ? (
        <section className="panel">
          <p className="muted">Todavía no hay reportes.</p>
        </section>
      ) : (
        <section className="panel">
          <div className="roster-list">
            {rows.map(({ report, targetTeam, reportedUser }) => (
              <div key={report.id} className="roster-row">
                <div>
                  <strong>
                    {REPORT_CATEGORIES[report.category] ?? report.category}
                  </strong>
                  <span>
                    {reportedUser
                      ? `${reportedUser.name ?? "Jugador"} (@${reportedUser.username})`
                      : targetTeam?.name ?? "Partido reportado"}{" "}
                    · {report.createdAt.toLocaleDateString("es-AR")}
                  </span>
                </div>
                <span className="role-pill">
                  {REPORT_STATUS_LABELS[report.status] ?? report.status}
                </span>
                <Link className="button tiny" href={`/reportes/${report.id}`}>
                  Ver
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
