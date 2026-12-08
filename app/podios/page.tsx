import Link from "next/link";
import { auth } from "@/auth";
import { FormatPodium } from "@/components/format-podium";
import { getSeasonPodiums } from "@/lib/results-service";

export const dynamic = "force-dynamic";

export default async function PodiumsPage() {
  await auth();
  const podiums = await getSeasonPodiums();

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Podios</p>
      <h1 className="title">Podios por formato.</h1>
      <p className="lead">
        Cada temporada cerrada deja un podio independiente por formato. Solo
        entran equipos con al menos 5 partidos oficiales validados.
      </p>

      {podiums.length === 0 ? (
        <section className="panel">
          <p className="muted">
            Todavía no hay temporadas cerradas con podios.
          </p>
          <Link className="button secondary" href="/tabla">
            Ver tabla activa
          </Link>
        </section>
      ) : (
        podiums.map((season) => (
          <section key={season.seasonId} className="panel podiums-season">
            <div className="section-head">
              <div>
                <p className="eyebrow">Temporada cerrada</p>
                <h2>{season.seasonName}</h2>
                <p className="muted">
                  {season.startsAt.toLocaleDateString("es-AR")} al{" "}
                  {season.endsAt.toLocaleDateString("es-AR")}
                </p>
              </div>
            </div>

            <div className="podium-grid">
              {season.formats.map((format) => (
                <FormatPodium
                  key={format.format}
                  format={format.format}
                  awards={format.awards}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </main>
  );
}
