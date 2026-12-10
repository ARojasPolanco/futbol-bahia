import Link from "next/link";
import { FormatPodium } from "@/components/format-podium";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSeasonPodiums } from "@/lib/results-service";

export const dynamic = "force-dynamic";

export default async function PodiumsPage() {
  const podiums = await getSeasonPodiums();

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <section className="page-head">
          <div>
            <p className="eyebrow">Temporadas cerradas</p>
            <h1 className="title">Podios.</h1>
            <p className="lead">
              Cada temporada cerrada deja un podio independiente por formato.
              Solo entran equipos con al menos 5 partidos oficiales validados.
            </p>
          </div>
        </section>

        {podiums.length === 0 ? (
          <section className="panel empty-state">
            <p className="eyebrow">Sin temporadas cerradas</p>
            <h2>Todavía no hay podios.</h2>
            <p className="muted">
              Cuando cierre una temporada, acá quedan los tres primeros de cada
              formato.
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
                <span className="season-pill">
                  {season.formats.length} divisiones
                </span>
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
      <SiteFooter />
    </>
  );
}
