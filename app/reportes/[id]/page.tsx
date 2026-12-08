import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import {
  isReportTargetSide,
  REPORT_CATEGORIES,
  REPORT_STATUS_LABELS,
} from "@/lib/reports";
import {
  getReportDetails,
  getTeamIdsForUser,
} from "@/lib/reports-service";
import { respondToReport } from "../actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  permiso: "No tenés acceso a este reporte.",
  estado: "El reporte ya no admite respuestas.",
  respuesta: "Escribí una respuesta de al menos 5 caracteres.",
};

type ReportDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function ReportDetailPage({
  params,
  searchParams,
}: ReportDetailPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const { id } = await params;
  const { ok, error } = await searchParams;
  const report = await getReportDetails(id);

  if (!report) {
    notFound();
  }

  const admin = isAdmin(session.user.email);
  const teamIds = await getTeamIdsForUser(session.user.id);
  const isReporter = report.report.reporterUserId === session.user.id;
  const isTarget =
    isReportTargetSide(report.report, session.user.id, teamIds) && !isReporter;

  if (!admin && !isReporter && !isTarget) {
    notFound();
  }

  return (
    <main className="shell narrow">
      <Link className="back-link" href="/reportes">
        Volver a reportes
      </Link>

      <p className="eyebrow">Reporte</p>
      <h1 className="title">
        {REPORT_CATEGORIES[report.report.category] ?? report.report.category}
      </h1>
      <p className="lead">
        {REPORT_STATUS_LABELS[report.report.status] ?? report.report.status} ·{" "}
        {report.report.createdAt.toLocaleDateString("es-AR")}
      </p>

      {ok === "respuesta" ? (
        <p className="success">Respuesta enviada.</p>
      ) : null}

      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos completar la acción."}
        </p>
      ) : null}

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Partes</p>
            <h2>
              {report.reportedUser
                ? `${report.reportedUser.name ?? "Jugador"} (@${report.reportedUser.username})`
                : report.targetTeam?.name ?? "Partido"}
            </h2>
          </div>
          <span className="role-pill">
            {REPORT_STATUS_LABELS[report.report.status] ??
              report.report.status}
          </span>
        </div>

        <p className="muted">
          Reportado por{" "}
          {report.reporter.name ?? "Jugador"} (@{report.reporter.username})
        </p>

        <p className="notice">{report.report.reason}</p>

        {report.report.evidenceUrl ? (
          <p>
            <a
              href={report.report.evidenceUrl}
              target="_blank"
              rel="noreferrer"
            >
              Ver evidencia
            </a>
          </p>
        ) : (
          <p className="muted">Sin evidencia adjunta.</p>
        )}
      </section>

      {isTarget && report.report.status === "open" ? (
        <section className="panel">
          <p className="eyebrow">Derecho a respuesta</p>
          <h2>Responder</h2>
          <form action={respondToReport} className="form">
            <input type="hidden" name="reportId" value={report.report.id} />
            <div>
              <label htmlFor="report-response">Tu respuesta</label>
              <textarea
                id="report-response"
                name="response"
                rows={4}
                maxLength={1000}
                required
              />
            </div>
            <button className="button primary" type="submit">
              Enviar respuesta
            </button>
          </form>
        </section>
      ) : null}

      {report.report.responseText ? (
        <section className="panel">
          <p className="eyebrow">Respuesta de la otra parte</p>
          <p>{report.report.responseText}</p>
        </section>
      ) : null}

      {report.report.resolutionNote ? (
        <section className="panel">
          <p className="eyebrow">Resolución</p>
          <p>{report.report.resolutionNote}</p>
        </section>
      ) : null}
    </main>
  );
}
