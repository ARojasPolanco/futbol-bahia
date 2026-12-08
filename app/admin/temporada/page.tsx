import { desc } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { seasons } from "@/db/schema";
import { SeasonForm } from "@/components/season-form";
import { isAdmin } from "@/lib/admin";
import { createSeason, closeActiveSeason } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSeasonPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const seasonList = await db
    .select()
    .from(seasons)
    .orderBy(desc(seasons.createdAt));
  const activeSeason = seasonList.find((season) => season.status === "active");

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/tabla">Tabla</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/podios">Podios</Link>
          <Link href="/admin/canchas">Canchas</Link>
          <Link href="/admin/temporada">Temporada</Link>
          <Link href="/admin/disputas">Disputas</Link>
          <Link href="/admin/resultados">Resultados</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Temporada.</h1>
      <p className="lead">
        Creá el ciclo de 6 meses que va a alimentar la tabla de posiciones. Al
        cerrar la temporada se generan los podios por formato.
      </p>

      {activeSeason ? (
        <section className="panel">
          <p className="eyebrow">Temporada activa</p>
          <h2>{activeSeason.name}</h2>
          <p className="muted">
            {activeSeason.startsAt.toLocaleDateString("es-AR")} al{" "}
            {activeSeason.endsAt.toLocaleDateString("es-AR")}
          </p>
          <form action={closeActiveSeason}>
            <input type="hidden" name="seasonId" value={activeSeason.id} />
            <button className="button secondary" type="submit">
              Cerrar temporada
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel">
        <p className="eyebrow">Nueva temporada</p>
        <h2>Crear ciclo</h2>
        <SeasonForm action={createSeason} />
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Historial</p>
            <h2>{seasonList.length} temporadas</h2>
          </div>
        </div>
        <div className="roster-list">
          {seasonList.map((season) => (
            <div key={season.id} className="roster-row">
              <div>
                <strong>{season.name}</strong>
                <span>
                  {season.startsAt.toLocaleDateString("es-AR")} al{" "}
                  {season.endsAt.toLocaleDateString("es-AR")}
                </span>
              </div>
              <span className="role-pill">{season.status}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
