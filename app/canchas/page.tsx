import { desc, eq } from "drizzle-orm";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { db } from "@/db";
import { venues } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function VenuesPage() {
  const venueList = await db
    .select()
    .from(venues)
    .where(eq(venues.status, "active"))
    .orderBy(desc(venues.createdAt));

  return (
    <>
      <SiteHeader />
      <main className="shell">
        <section className="page-head">
          <div>
            <p className="eyebrow">Canchas</p>
            <h1 className="title">Dónde jugar.</h1>
            <p className="lead">
              Complejos de Bahía Blanca. Cada equipo reserva su turno
              directamente con la cancha.
            </p>
          </div>
          <div className="page-head-meta">
            <span className="season-pill">
              {venueList.length} complejos cargados
            </span>
          </div>
        </section>

        {venueList.length === 0 ? (
          <section className="panel empty-state">
            <p className="eyebrow">Sin canchas</p>
            <h2>Todavía no hay complejos cargados.</h2>
            <p className="muted">
              Cuando administración cargue una cancha, va a aparecer acá.
            </p>
          </section>
        ) : (
          <section className="venue-grid">
            {venueList.map((venue) => (
              <article key={venue.id} className="venue-card">
                <div className="venue-card-head">
                  <div>
                    <h2>{venue.name}</h2>
                    <p className="muted">
                      {venue.address} · {venue.zone}
                    </p>
                  </div>
                  <span className="role-pill">
                    {venue.formats.join(" · ") || "Sin formato"}
                  </span>
                </div>

                <div className="venue-details">
                  <div>
                    <span>Teléfono</span>
                    <strong>{venue.phone ?? "Sin completar"}</strong>
                  </div>
                  <div>
                    <span>Precio de referencia</span>
                    <strong>
                      {venue.referencePrice
                        ? `$${venue.referencePrice.toLocaleString("es-AR")}`
                        : "Sin completar"}
                    </strong>
                  </div>
                  <div className="venue-detail-wide">
                    <span>Cómo reservar</span>
                    <strong>
                      {venue.bookingInstructions ?? "Sin completar"}
                    </strong>
                  </div>
                </div>

                {venue.mapsUrl ? (
                  <a
                    className="button secondary"
                    href={venue.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver en Maps
                  </a>
                ) : null}
              </article>
            ))}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
