import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import {
  REPORT_CATEGORIES,
  REPORT_STATUS_LABELS,
} from "@/lib/reports";
import { getAdminReports } from "@/lib/reports-service";
import { resolveReport } from "@/app/reportes/actions";

export const dynamic = "force-dynamic";

const STATUS_ORDER: Record<string, number> = {
  open: 0,
  responded: 1,
  resolved: 2,
  dismissed: 3,
};

const ERROR_MESSAGES: Record<string, string> = {
  permiso: "No tenés permisos para resolver reportes.",
  datos: "Completá una resolución válida.",
  estado: "El reporte ya no está pendiente.",
};

type AdminReportsPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const rows = (await getAdminReports()).sort(
    (a, b) =>
      (STATUS_ORDER[a.report.status] ?? 9) -
        (STATUS_ORDER[b.report.status] ?? 9) ||
      b.report.createdAt.getTime() - a.report.createdAt.getTime(),
  );

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/tabla">Tabla</Link>
          <Link href="/admin/disputas">Disputas</Link>
          <Link href="/admin/resultados">Resultados</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Reportes.</h1>
      <p className="lead">
        Casos reportados por la comunidad. Al resolver, ambas partes reciben
        una notificación y la acción queda auditada.
      </p>

      {ok ? <p className="success">Reporte resuelto.</p> : null}

      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos resolver el reporte."}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <section className="panel">
          <p className="muted">No hay reportes.</p>
        </section>
      ) : (
        rows.map(({ report, reporter, reportedUser, targetTeam }) => (
          <section key={report.id} className="panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">
                  {REPORT_CATEGORIES[report.category] ?? report.category} ·{" "}
                  {report.createdAt.toLocaleDateString("es-AR")}
                </p>
                <h2>
                  {reportedUser
                    ? `${reportedUser.name ?? "Jugador"} (@${reportedUser.username})`
                    : targetTeam?.name ?? "Partido"}
                </h2>
              </div>
              <span className="role-pill">
                {REPORT_STATUS_LABELS[report.status] ?? report.status}
              </span>
            </div>

            <p className="muted">
              Reportado por {reporter.name ?? "Jugador"} (@
              {reporter.username})
            </p>
            <p className="notice">{report.reason}</p>

            {report.evidenceUrl ? (
              <p>
                <a
                  href={report.evidenceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver evidencia
                </a>
              </p>
            ) : (
              <p className="muted">Sin evidencia adjunta.</p>
            )}

            {report.responseText ? (
              <p>
                <strong>Respuesta:</strong> {report.responseText}
              </p>
            ) : null}

            {report.status === "open" || report.status === "responded" ? (
              <form action={resolveReport} className="form">
                <input type="hidden" name="reportId" value={report.id} />
                <div>
                  <label htmlFor={`status-${report.id}`}>Resolución</label>
                  <select
                    id={`status-${report.id}`}
                    name="status"
                    defaultValue="resolved"
                    required
                  >
                    <option value="resolved">Resolver</option>
                    <option value="dismissed">Descartar</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`note-${report.id}`}>
                    Nota de resolución
                  </label>
                  <textarea
                    id={`note-${report.id}`}
                    name="note"
                    rows={2}
                    maxLength={500}
                    required
                  />
                </div>
                <button className="button primary" type="submit">
                  Resolver reporte
                </button>
              </form>
            ) : (
              <p className="muted">{report.resolutionNote}</p>
            )}

            <Link className="button tiny" href={`/reportes/${report.id}`}>
              Ver detalle
            </Link>
          </section>
        ))
      )}
    </main>
  );
}
