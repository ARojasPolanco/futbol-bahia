import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  getUnreadNotificationCount,
  getUserNotifications,
} from "@/lib/reports-service";
import { markAllNotificationsRead } from "./actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const notifications = await getUserNotifications(session.user.id);
  const unread = await getUnreadNotificationCount(session.user.id);

  return (
    <main className="shell narrow">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/reportes">Reportes</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Notificaciones</p>
      <h1 className="title">Centro de notificaciones.</h1>
      <p className="lead">
        {unread > 0 ? `${unread} sin leer.` : "Estás al día."}
      </p>

      {unread > 0 ? (
        <form action={markAllNotificationsRead}>
          <button className="button secondary" type="submit">
            Marcar todas como leídas
          </button>
        </form>
      ) : null}

      {notifications.length === 0 ? (
        <section className="panel">
          <p className="muted">Todavía no tenés notificaciones.</p>
        </section>
      ) : (
        <section className="panel">
          <div className="roster-list">
            {notifications.map((notification) => (
              <div key={notification.id} className="roster-row">
                <div>
                  <strong>{notification.title}</strong>
                  <span>{notification.body}</span>
                  <span>
                    {notification.createdAt.toLocaleString("es-AR")}
                  </span>
                  {notification.emailStatus ? (
                    <span>
                      Email:{" "}
                      {notification.emailStatus === "sent"
                        ? "enviado"
                        : notification.emailStatus === "not_configured"
                          ? "sin configurar"
                          : "falló"}
                    </span>
                  ) : null}
                </div>
                {notification.link ? (
                  <Link className="button tiny" href={notification.link}>
                    Ver
                  </Link>
                ) : null}
                <span className="role-pill">
                  {notification.readAt ? "Leída" : "Nueva"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
