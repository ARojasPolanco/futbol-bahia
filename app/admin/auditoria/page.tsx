import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { getAdminAuditLogs } from "@/lib/reports-service";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const logs = await getAdminAuditLogs();

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/admin/disputas">Disputas</Link>
          <Link href="/admin/resultados">Resultados</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Auditoría.</h1>
      <p className="lead">Últimas 100 acciones sensibles del sistema.</p>

      <section className="panel">
        {logs.length === 0 ? (
          <p className="muted">Todavía no hay acciones registradas.</p>
        ) : (
          <div className="roster-list">
            {logs.map(({ log, actor }) => (
              <div key={log.id} className="roster-row">
                <div>
                  <strong>{log.action}</strong>
                  <span>
                    {log.entityType}
                    {log.detail ? ` · ${log.detail}` : ""}
                  </span>
                </div>
                <div>
                  <strong>{actor?.name ?? "Sistema"}</strong>
                  <span>{log.createdAt.toLocaleString("es-AR")}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
